
from pathlib import Path
from datetime import date, datetime
import importlib

from sqlalchemy import text
from sqlalchemy.orm import Session


try:
    duckdb = importlib.import_module("duckdb")
except ImportError:
    duckdb = None


# =========================================================
# FILE CONFIGURATION
# =========================================================

ROOT = Path(__file__).resolve().parents[3]

MARKET_DATA_PATH = (
    ROOT
    / "ml"
    / "market_price_data"
    / "karnataka_mandi_unified.parquet"
)

REGISTRY_PATH = (
    ROOT
    / "ml"
    / "market_price_artifacts"
    / "deployment_registry"
    / "mandi_deployment_registry.parquet"
)


# =========================================================
# DUCKDB CONNECTION
# =========================================================

def get_duckdb_connection():

    if not MARKET_DATA_PATH.exists():
        raise FileNotFoundError(MARKET_DATA_PATH)

    conn = duckdb.connect(database=":memory:")

    conn.execute("SET memory_limit = '512MB'")
    conn.execute("SET threads = 2")

    return conn


def query_parquet(sql, params=None):

    conn = get_duckdb_connection()

    try:

        result = conn.execute(
            sql,
            params or []
        )

        columns = [
            column[0]
            for column in result.description
        ]

        return [
            dict(zip(columns, row))
            for row in result.fetchall()
        ]

    finally:
        conn.close()


# =========================================================
# DISTRICT LIST
# =========================================================

def get_market_districts():

    rows = query_parquet("""
        SELECT DISTINCT district_name

        FROM read_parquet(?)

        WHERE mapping_complete = TRUE
          AND district_name IS NOT NULL

        ORDER BY district_name
    """, [str(MARKET_DATA_PATH)])

    return {
        "success": True,
        "total_districts": len(rows),
        "districts": [
            row["district_name"]
            for row in rows
        ]
    }


# =========================================================
# DISTRICT-WISE COMMODITIES
# =========================================================

def get_market_commodities(district: str):

    rows = query_parquet("""
        SELECT
            commodity_id,
            standard_commodity,
            display_name,
            COUNT(*) AS total_records,
            COUNT(DISTINCT market_id) AS total_markets,
            MAX(arrival_date) AS latest_date

        FROM read_parquet(?)

        WHERE district_name = ?
          AND mapping_complete = TRUE
          AND price_valid = TRUE
          AND date_valid = TRUE

        GROUP BY
            commodity_id,
            standard_commodity,
            display_name

        ORDER BY display_name

    """, [
        str(MARKET_DATA_PATH),
        district
    ])

    return {
        "success": True,
        "district": district,
        "total_commodities": len(rows),
        "commodities": rows
    }


# =========================================================
# AVAILABLE MARKETS
# =========================================================

def get_available_markets(
    district: str,
    commodity_id: str | None = None
):

    conditions = [
        "district_name = ?",
        "mapping_complete = TRUE",
        "price_valid = TRUE",
        "date_valid = TRUE"
    ]

    params = [
        str(MARKET_DATA_PATH),
        district
    ]

    if commodity_id:

        conditions.append("commodity_id = ?")
        params.append(commodity_id)

    where_clause = " AND ".join(conditions)

    rows = query_parquet(f"""
        SELECT
            market_id,
            market_name,
            COUNT(*) AS total_records,
            COUNT(DISTINCT commodity_id)
                AS total_commodities,
            MAX(arrival_date) AS latest_date

        FROM read_parquet(?)

        WHERE {where_clause}

        GROUP BY market_id, market_name

        ORDER BY market_name

    """, params)

    return {
        "success": True,
        "district": district,
        "commodity_id": commodity_id,
        "total_markets": len(rows),
        "markets": rows
    }


# =========================================================
# DATA FRESHNESS
# =========================================================

def get_freshness(arrival_date):

    if not arrival_date:

        return {
            "age_days": None,
            "status": "Unavailable"
        }

        # Normalize datetime values to date
    if isinstance(arrival_date, datetime):
        arrival_date = arrival_date.date()

    elif isinstance(arrival_date, str):
        arrival_date = datetime.fromisoformat(
            arrival_date.strip()
        ).date()

    age = (date.today() - arrival_date).days

    if age < 0:
        status = "Invalid future date"

    elif age == 0:
        status = "Today"

    elif age <= 7:
        status = "Recent"

    elif age <= 30:
        status = "Delayed"

    else:
        status = "Outdated"

    return {
        "age_days": age,
        "status": status
    }


# =========================================================
# LATEST STORED MARKET PRICES
# =========================================================

def get_latest_market_prices(
    db: Session,
    district: str,
    commodity_id: str | None = None,
    market_id: str | None = None,
    page: int = 1,
    limit: int = 20
):

    if page < 1 or not 1 <= limit <= 100:
        raise ValueError("Invalid pagination.")

    conditions = ["district_name = :district"]

    params = {
        "district": district
    }

    if commodity_id:

        conditions.append(
            "commodity_id = :commodity_id"
        )

        params["commodity_id"] = commodity_id

    if market_id:

        conditions.append(
            "market_id = :market_id"
        )

        params["market_id"] = market_id

    where_clause = " AND ".join(conditions)

    latest_date = db.execute(
        text(f"""
            SELECT MAX(arrival_date)

            FROM mandi_market_observations

            WHERE {where_clause}
        """),
        params
    ).scalar()

    if latest_date is None:

        return {
            "success": True,
            "district": district,
            "total_records": 0,
            "latest_date": None,
            "freshness": get_freshness(None),
            "records": [],
            "message": (
                "No synchronized daily observations "
                "are available for this selection."
            )
        }

    conditions.append(
        "arrival_date = :latest_date"
    )

    params["latest_date"] = latest_date

    where_clause = " AND ".join(conditions)

    total_records = db.execute(
        text(f"""
            SELECT COUNT(*)

            FROM mandi_market_observations

            WHERE {where_clause}
        """),
        params
    ).scalar()

    params["limit"] = limit
    params["offset"] = (page - 1) * limit

    rows = db.execute(
        text(f"""
            SELECT
                id,
                district_name,
                market_id,
                market_name,
                commodity_id,
                commodity_name,
                variety,
                grade,
                arrival_date,
                min_price,
                max_price,
                modal_price,
                price_currency,
                price_unit,
                unit_verified,
                mapping_verified,
                source_verified,
                source_type,
                source_file,
                quality_status,
                training_eligible,
                profitability_eligible,
                updated_at

            FROM mandi_market_observations

            WHERE {where_clause}

            ORDER BY
                market_name,
                commodity_name,
                variety,
                grade,
                id

            LIMIT :limit OFFSET :offset
        """),
        params
    ).mappings().all()

    return {
        "success": True,
        "district": district,
        "commodity_id": commodity_id,
        "market_id": market_id,
        "latest_date": latest_date,
        "freshness": get_freshness(latest_date),
        "total_records": total_records,
        "page": page,
        "limit": limit,
        "total_pages": (
            total_records + limit - 1
        ) // limit,
        "records": [
            dict(row) for row in rows
        ],
        "source": "TiDB synchronized observations",
        "is_live_api": False,
        "warning": (
            "Prices are stored observations. "
            "Price units remain unverified."
        )
    }


# =========================================================
# HISTORICAL MARKET PRICES
# =========================================================

def get_historical_market_prices(
    district: str,
    commodity_id: str,
    market_id: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    page: int = 1,
    limit: int = 20
):

    if page < 1 or not 1 <= limit <= 100:
        raise ValueError("Invalid pagination.")

    if start_date and end_date:
        if start_date > end_date:
            raise ValueError("Invalid date range.")

    conditions = [
        "district_name = ?",
        "commodity_id = ?",
        "mapping_complete = TRUE",
        "price_valid = TRUE",
        "date_valid = TRUE",
        "repeated_observation_key = FALSE"
    ]

    params = [
        str(MARKET_DATA_PATH),
        district,
        commodity_id
    ]

    if market_id:

        conditions.append("market_id = ?")
        params.append(market_id)

    if start_date:

        conditions.append("arrival_date >= ?")
        params.append(start_date)

    if end_date:

        conditions.append("arrival_date <= ?")
        params.append(end_date)

    where_clause = " AND ".join(conditions)

    total = query_parquet(f"""
        SELECT COUNT(*) AS total_records

        FROM read_parquet(?)

        WHERE {where_clause}
    """, params)[0]["total_records"]

    rows = query_parquet(f"""
        SELECT
            district_name,
            market_id,
            market_name,
            commodity_id,
            display_name,
            variety,
            grade,
            arrival_date,
            min_price,
            max_price,
            modal_price,
            price_currency,
            price_unit,
            unit_verified,
            quality_status,
            extreme_price_candidate,
            source_type

        FROM read_parquet(?)

        WHERE {where_clause}

        ORDER BY
            arrival_date DESC,
            market_id,
            variety,
            grade

        LIMIT ? OFFSET ?

    """, params + [
        limit,
        (page - 1) * limit
    ])

    return {
        "success": True,
        "district": district,
        "commodity_id": commodity_id,
        "market_id": market_id,
        "total_records": total,
        "page": page,
        "limit": limit,
        "total_pages": (
            total + limit - 1
        ) // limit,
        "records": rows,
        "source": "Unified historical Parquet",
        "warning": (
            "Reported price values have "
            "unverified measurement units."
        )
    }


# =========================================================
# HISTORICAL DATA COVERAGE
# =========================================================

def get_market_data_coverage():

    rows = query_parquet("""
        SELECT
            district_name,
            COUNT(*) AS total_records,
            COUNT(DISTINCT market_id)
                AS total_markets,
            COUNT(DISTINCT commodity_id)
                AS total_commodities,
            MIN(arrival_date) AS earliest_date,
            MAX(arrival_date) AS latest_date

        FROM read_parquet(?)

        WHERE mapping_complete = TRUE
          AND price_valid = TRUE
          AND date_valid = TRUE

        GROUP BY district_name

        ORDER BY district_name

    """, [str(MARKET_DATA_PATH)])

    summary = query_parquet("""
        SELECT
            COUNT(*) AS total_records,
            COUNT(DISTINCT district_name)
                AS total_districts,
            COUNT(DISTINCT market_id)
                AS total_markets,
            COUNT(DISTINCT commodity_id)
                AS total_commodities,
            MIN(arrival_date) AS earliest_date,
            MAX(arrival_date) AS latest_date,
            COUNT(*) FILTER (
                WHERE unit_verified = TRUE
            ) AS verified_unit_records

        FROM read_parquet(?)

        WHERE mapping_complete = TRUE
          AND price_valid = TRUE
          AND date_valid = TRUE

    """, [str(MARKET_DATA_PATH)])[0]

    return {
        "success": True,
        "summary": summary,
        "district_coverage": rows,
        "mapping_status": "Provisional",
        "source": "Unified historical Parquet"
    }



# =========================================================
# AVAILABLE MARKET VARIETIES AND GRADES
# =========================================================

def get_market_varieties(
    district: str,
    commodity_id: str,
    market_id: str
):

    rows = query_parquet("""
        SELECT
            variety,
            grade,
            COUNT(*) AS total_records,
            MIN(arrival_date) AS earliest_date,
            MAX(arrival_date) AS latest_date

        FROM read_parquet(?)

        WHERE district_name = ?
          AND commodity_id = ?
          AND market_id = ?
          AND mapping_complete = TRUE
          AND price_valid = TRUE
          AND date_valid = TRUE
          AND repeated_observation_key = FALSE

        GROUP BY variety, grade

        ORDER BY variety, grade

    """, [
        str(MARKET_DATA_PATH),
        district,
        commodity_id,
        market_id
    ])

    return {
        "success": True,
        "district": district,
        "commodity_id": commodity_id,
        "market_id": market_id,
        "total_variety_grade_combinations": len(rows),
        "varieties": rows
    }


# =========================================================
# HISTORICAL MARKET PRICE TRENDS
# =========================================================

def get_market_price_trends(
    district: str,
    commodity_id: str,
    market_id: str,
    variety: str,
    grade: str,
    start_date: date,
    end_date: date,
    interval: str = "monthly"
):

    if start_date > end_date:
        raise ValueError("Invalid date range.")

    if end_date > date.today():
        raise ValueError("End date cannot be in the future.")

    intervals = {
        "daily": "day",
        "weekly": "week",
        "monthly": "month",
        "yearly": "year"
    }

    if interval not in intervals:
        raise ValueError("Invalid trend interval.")

    group_interval = intervals[interval]

    params = [
        str(MARKET_DATA_PATH),
        district,
        commodity_id,
        market_id,
        variety,
        grade,
        start_date,
        end_date
    ]

    rows = query_parquet(f"""
        SELECT
            CAST(
                DATE_TRUNC(
                    '{group_interval}',
                    arrival_date
                ) AS DATE
            ) AS period,

            COUNT(*) AS observations,

            COUNT(DISTINCT arrival_date)
                AS reporting_days,

            MIN(arrival_date)
                AS first_observation_date,

            MAX(arrival_date)
                AS last_observation_date,

            ROUND(AVG(min_price), 2)
                AS average_min_price,

            ROUND(AVG(max_price), 2)
                AS average_max_price,

            ROUND(AVG(modal_price), 2)
                AS average_modal_price,

            ROUND(MEDIAN(modal_price), 2)
                AS median_modal_price,

            MIN(modal_price)
                AS lowest_modal_price,

            MAX(modal_price)
                AS highest_modal_price,

            COUNT(*) FILTER (
                WHERE unit_verified = TRUE
            ) AS verified_unit_records

        FROM read_parquet(?)

        WHERE district_name = ?
          AND commodity_id = ?
          AND market_id = ?
          AND variety = ?
          AND grade = ?
          AND arrival_date BETWEEN ? AND ?
          AND mapping_complete = TRUE
          AND price_valid = TRUE
          AND date_valid = TRUE
          AND repeated_observation_key = FALSE
          AND extreme_price_candidate
              IS DISTINCT FROM TRUE

        GROUP BY period

        ORDER BY period

    """, params)

    selection = {
        "district": district,
        "commodity_id": commodity_id,
        "market_id": market_id,
        "variety": variety,
        "grade": grade,
        "start_date": start_date,
        "end_date": end_date,
        "interval": interval
    }

    if not rows:

        return {
            "success": True,
            "selection": selection,
            "total_periods": 0,
            "summary": None,
            "trends": [],
            "message": (
                "No observations available "
                "for the selected filters."
            )
        }

    total_observations = sum(
        row["observations"] for row in rows
    )

    first_price = rows[0]["average_modal_price"]
    last_price = rows[-1]["average_modal_price"]

    price_change = None
    price_change_pct = None

    if len(rows) >= 2 and first_price > 0:

        price_change = round(
            last_price - first_price,
            2
        )

        price_change_pct = round(
            ((last_price - first_price)
             / first_price) * 100,
            2
        )

    average_price = round(
        sum(
            row["average_modal_price"]
            * row["observations"]
            for row in rows
        ) / total_observations,
        2
    )

    trend_direction = "Insufficient observations"

    if price_change is not None:

        if price_change > 0:
            trend_direction = "Increasing"

        elif price_change < 0:
            trend_direction = "Decreasing"

        else:
            trend_direction = "Stable"

    return {
        "success": True,

        "selection": selection,

        "total_periods": len(rows),

        "summary": {

            "total_observations":
                total_observations,

            "reporting_days": sum(
                row["reporting_days"]
                for row in rows
            ),

            "earliest_observation":
                rows[0]["first_observation_date"],

            "latest_observation":
                rows[-1]["last_observation_date"],

            "first_period_average_modal_price":
                first_price,

            "latest_period_average_modal_price":
                last_price,

            "average_modal_price":
                average_price,

            "lowest_modal_price": min(
                row["lowest_modal_price"]
                for row in rows
            ),

            "highest_modal_price": max(
                row["highest_modal_price"]
                for row in rows
            ),

            "price_change": price_change,

            "price_change_pct":
                price_change_pct,

            "trend_direction":
                trend_direction
        },

        "trends": rows,

        "price_currency": "Unverified",
        "price_unit": "Unknown",
        "unit_verified": False,

        "is_forecast": False,
        "profitability_eligible": False,

        "source": "Unified historical Parquet",

        "warnings": [
            "Price units and currency remain unverified.",
            "Historical market mappings are provisional.",
            "Missing reporting dates are not interpolated.",
            "Flagged extreme price observations are excluded.",
            "Daily observations may still require outlier review.",
            "Historical trends do not guarantee future prices."
        ]
    }
# ==========================================================
# ADVANCED MARKET FORECAST SUPPORT
# ==========================================================

FORECAST_REGISTRY_PATH = (
    ROOT
    / "ml"
    / "market_price_artifacts"
    / "deployment_registry"
    / "mandi_deployment_registry.parquet"
)


def get_market_forecast_support(
    district: str,
    commodity_id: str,
    market_id: str,
    variety: str,
    grade: str,
):
        # Normalize input parameters
    district = district.strip()
    commodity_id = commodity_id.strip()
    market_id = market_id.strip()
    variety = variety.strip()
    grade = grade.strip()
    if not FORECAST_REGISTRY_PATH.exists():
        raise FileNotFoundError(
            "Market forecast deployment registry not found."
        )

    sql = """
        SELECT
            series_id,
            district_name,
            market_id,
            market_name,
            commodity_id,
            display_name,
            variety,
            grade,
            horizon_days,
            selected_model,
            selection_reason,
            training_samples,
            validation_samples,
            test_samples,
            test_mae,
            test_rmse,
            test_mape_pct,
            test_wape_pct,
            median_ape_pct,
            p90_ape_pct,
            direction_accuracy_pct,
            feature_records,
            first_feature_date,
            latest_feature_date,
            market_records,
            reporting_days,
            first_market_observation,
            latest_market_observation,
            assessment_date,
            validation_supported,
            test_supported,
            error_category,
            historical_demo_eligible,
            unit_verified,
            mapping_verified,
            independently_validated,
            production_approved,
            profitability_eligible,
            forecast_blockers,
            deployment_status
        FROM read_parquet(?)
        WHERE district_name = ?
          AND commodity_id = ?
          AND market_id = ?
          AND COALESCE(variety, '') = ?
          AND COALESCE(grade, '') = ?
        ORDER BY horizon_days
    """

    records = query_parquet(
        sql,
        [
            str(FORECAST_REGISTRY_PATH),
            district,
            commodity_id,
            market_id,
            variety,
            grade,
        ],
    )

    profiles = {
        int(record["horizon_days"]): record
        for record in records
    }

    horizons = []

    for horizon in [7, 15, 30]:

        record = profiles.get(horizon)

        if record is None:
            horizons.append({
                "horizon_days": horizon,
                "model_available": False,
                "historical_demo_eligible": False,
                "forecast_available": False,
                "production_approved": False,
                "status": "Forecast withheld",
                "blockers": [
                    "No model profile for this market series."
                ],
            })
            continue

        market_freshness = get_freshness(
            record["latest_market_observation"]
        )

        feature_freshness = get_freshness(
            record["latest_feature_date"]
        )

        blockers = [
            reason.strip()
            for reason in str(
                record.get("forecast_blockers") or ""
            ).split("|")
            if reason.strip()
        ]

        demo_eligible = bool(
            record["historical_demo_eligible"]
        )

        horizons.append({
            "horizon_days": horizon,
            "model_available": True,
            "selected_model": record["selected_model"],
            "selection_reason": record["selection_reason"],

            "data_support": {
                "training_samples": record["training_samples"],
                "validation_samples": record["validation_samples"],
                "test_samples": record["test_samples"],
                "feature_records": record["feature_records"],
                "market_records": record["market_records"],
                "reporting_days": record["reporting_days"],
            },

            "performance": {
                "mae": record["test_mae"],
                "rmse": record["test_rmse"],
                "mape_pct": record["test_mape_pct"],
                "wape_pct": record["test_wape_pct"],
                "median_ape_pct": record["median_ape_pct"],
                "p90_ape_pct": record["p90_ape_pct"],
                "direction_accuracy_pct": (
                    record["direction_accuracy_pct"]
                ),
                "error_category": record["error_category"],
            },

            "freshness": {
                "latest_market_observation": (
                    record["latest_market_observation"]
                ),
                "latest_feature_date": (
                    record["latest_feature_date"]
                ),
                "market_freshness": market_freshness,
                "feature_freshness": feature_freshness,
                "registry_assessment_date": (
                    record["assessment_date"]
                ),
            },

            "validation_supported": bool(
                record["validation_supported"]
            ),
            "test_supported": bool(
                record["test_supported"]
            ),
            "historical_demo_eligible": demo_eligible,
            "unit_verified": bool(record["unit_verified"]),
            "mapping_verified": bool(record["mapping_verified"]),
            "independently_validated": bool(
                record["independently_validated"]
            ),

            # Production forecasts remain disabled.
            "forecast_available": False,
            "production_approved": False,
            "profitability_eligible": False,

            "status": (
                "Historical demonstration available"
                if demo_eligible
                else "Forecast withheld"
            ),

            "blockers": blockers,
        })

    supported_horizons = [
        item["horizon_days"]
        for item in horizons
        if item["historical_demo_eligible"]
    ]

    return {
        "success": True,

        "selection": {
            "district": district,
            "commodity_id": commodity_id,
            "market_id": market_id,
            "variety": variety,
            "grade": grade,
        },

        "assessment_date": date.today().isoformat(),

        "model_profiles_found": len(records),

        "historical_demo_available": bool(
            supported_horizons
        ),

        "supported_demo_horizons": supported_horizons,

        "production_forecast_available": False,
        "profitability_eligible": False,

        "horizons": horizons,

        "source": "Market forecast deployment registry",

        "warnings": [
            "Historical demonstrations are not live forecasts.",
            "Price units and currency remain unverified.",
            "Model performance is based on historical evaluation.",
            "Independent model validation is pending.",
            "Production forecasts are currently disabled.",
        ],
    }
