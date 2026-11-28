
from pathlib import Path
from datetime import date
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
