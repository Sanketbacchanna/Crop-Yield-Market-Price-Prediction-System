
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
