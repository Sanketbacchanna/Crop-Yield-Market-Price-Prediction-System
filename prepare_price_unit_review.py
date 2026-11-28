
from pathlib import Path

import duckdb


ROOT = Path(__file__).resolve().parent

DATA_DIR = ROOT / "ml" / "market_price_data"
AUDIT_DIR = ROOT / "ml" / "market_price_audit"

SOURCE = DATA_DIR / "karnataka_mandi_unified.parquet"

if not SOURCE.exists():
    raise FileNotFoundError(SOURCE)


def sql_path(path):
    return path.as_posix().replace("'", "''")


print("=" * 75)
print("MANDI PRICE UNIT VERIFICATION REPORT")
print("=" * 75)


# =============================================
# DATABASE CONNECTION
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")
con.execute("SET threads = 2")

con.execute(f"""
    CREATE VIEW mandi AS

    SELECT *

    FROM read_parquet(
        '{sql_path(SOURCE)}'
    )
""")


# =============================================
# HISTORICAL COMMODITY PRICE PROFILES
# =============================================

con.execute("""
    CREATE TABLE commodity_price_profiles AS

    SELECT

        commodity_id,

        display_name,

        commodity_category,

        forecast_scope,

        COUNT(*) AS total_records,

        COUNT(DISTINCT district_name)
            AS districts,

        COUNT(DISTINCT market_id)
            AS markets,

        MIN(arrival_date)
            AS first_date,

        MAX(arrival_date)
            AS latest_date,

        ROUND(MIN(modal_price), 2)
            AS lowest_price,

        ROUND(
            QUANTILE_CONT(modal_price, 0.05), 2
        ) AS price_p05,

        ROUND(MEDIAN(modal_price), 2)
            AS median_price,

        ROUND(AVG(modal_price), 2)
            AS average_price,

        ROUND(
            QUANTILE_CONT(modal_price, 0.95), 2
        ) AS price_p95,

        ROUND(MAX(modal_price), 2)
            AS highest_price,

        'Unverified' AS currency,

        'Unknown' AS price_unit,

        FALSE AS unit_verified,

        FALSE AS training_eligible

    FROM mandi

    WHERE source_type = 'Historical CSV'

      AND mapping_complete

      AND price_valid

      AND date_valid

      AND NOT repeated_observation_key

      AND extreme_price_candidate = FALSE

    GROUP BY ALL
""")


# =============================================
# RECENT HISTORICAL PRICE PROFILES
# =============================================

con.execute("""
    CREATE TABLE recent_price_profiles AS

    SELECT

        commodity_id,

        display_name,

        commodity_category,

        COUNT(*) AS total_records,

        COUNT(DISTINCT district_name)
            AS districts,

        ROUND(MIN(modal_price), 2)
            AS lowest_price,

        ROUND(MEDIAN(modal_price), 2)
            AS median_price,

        ROUND(MAX(modal_price), 2)
            AS highest_price

    FROM mandi

    WHERE source_type = 'Historical CSV'

      AND arrival_date >= DATE '2024-01-01'

      AND mapping_complete

      AND date_valid

      AND price_valid

      AND NOT repeated_observation_key

      AND extreme_price_candidate = FALSE

    GROUP BY ALL
""")


# =============================================
# YEARLY PRICE DISTRIBUTION
# =============================================

con.execute("""
    CREATE TABLE yearly_price_profiles AS

    SELECT

        commodity_id,

        display_name,

        YEAR(arrival_date) AS reporting_year,

        COUNT(*) AS total_records,

        ROUND(MEDIAN(modal_price), 2)
            AS median_price,

        ROUND(
            QUANTILE_CONT(modal_price, 0.05), 2
        ) AS price_p05,

        ROUND(
            QUANTILE_CONT(modal_price, 0.95), 2
        ) AS price_p95

    FROM mandi

    WHERE source_type = 'Historical CSV'

      AND mapping_complete

      AND date_valid

      AND price_valid

      AND NOT repeated_observation_key

      AND extreme_price_candidate = FALSE

    GROUP BY ALL
""")


# =============================================
# DAILY PRICE COMPARISON
# =============================================

con.execute("""
    CREATE TABLE daily_price_comparison AS

    SELECT

        d.district_name,

        d.market_name,

        d.commodity_id,

        d.display_name,

        d.variety,

        d.grade,

        d.arrival_date,

        d.modal_price AS daily_modal_price,

        r.median_price
            AS recent_statewide_median,

        ROUND(

            d.modal_price /

            NULLIF(r.median_price, 0),

            4

        ) AS price_ratio,

        CASE

            WHEN r.median_price IS NULL

            THEN 'No recent historical reference'

            WHEN d.modal_price >
                 r.median_price * 20

            THEN 'High price - review required'

            WHEN d.modal_price <
                 r.median_price * 0.05

            THEN 'Low price - review required'

            ELSE 'No extreme ratio detected'

        END AS review_status,

        FALSE AS unit_verified

    FROM mandi d

    LEFT JOIN recent_price_profiles r

        ON d.commodity_id = r.commodity_id

    WHERE d.source_type = 'Daily CSV'
""")


# =============================================
# CREATE UNIT VERIFICATION TEMPLATE
# =============================================

con.execute("""
    CREATE TABLE unit_verification_template AS

    SELECT

        commodity_id,

        display_name,

        commodity_category,

        forecast_scope,

        total_records,

        median_price,

        '' AS verified_currency,

        '' AS verified_price_unit,

        '' AS official_source_reference,

        '' AS applicable_market,

        '' AS applicable_variety,

        '' AS applicable_grade,

        '' AS valid_from,

        '' AS valid_to,

        FALSE AS unit_verified,

        'Pending verification'
            AS verification_status

    FROM commodity_price_profiles
""")


# =============================================
# SAVE REPORTS
# =============================================

reports = {

    "commodity_price_unit_profiles.csv":
        "commodity_price_profiles",

    "recent_commodity_price_profiles.csv":
        "recent_price_profiles",

    "yearly_commodity_unit_profiles.csv":
        "yearly_price_profiles",

    "daily_price_unit_comparison.csv":
        "daily_price_comparison",

    "price_unit_verification_template.csv":
        "unit_verification_template"

}


for filename, table in reports.items():

    output_path = AUDIT_DIR / filename

    con.execute(f"""
        COPY (

            SELECT * FROM {table}

        )

        TO '{sql_path(output_path)}'

        (HEADER, DELIMITER ',')
    """)


# =============================================
# IMPORTANT CROP PRICE PROFILES
# =============================================

print("\n" + "=" * 75)
print("MAJOR CROP PRICE PROFILES")
print("=" * 75)

print(

    con.execute("""
        SELECT

            display_name,

            total_records,

            lowest_price,

            median_price,

            highest_price

        FROM recent_price_profiles

        WHERE display_name IN (

            'Rice',
            'Paddy (Common)',
            'Maize',
            'Wheat',
            'Tomato',
            'Onion',
            'Tur (Red Gram)',
            'Groundnut',
            'Cotton',
            'Arecanut',
            'Coconut',
            'Tender Coconut',
            'Ragi',
            'Jowar',
            'Bengal Gram'

        )

        ORDER BY display_name

    """).df().to_string(index=False)

)


# =============================================
# DAILY PRICE REVIEW SUMMARY
# =============================================

print("\n" + "=" * 75)
print("DAILY PRICE REVIEW SUMMARY")
print("=" * 75)

print(

    con.execute("""
        SELECT

            review_status,

            COUNT(*) AS total_records

        FROM daily_price_comparison

        GROUP BY review_status

        ORDER BY total_records DESC

    """).df().to_string(index=False)

)


# =============================================
# PRINT FLAGGED DAILY PRICES
# =============================================

print("\n" + "=" * 75)
print("DAILY PRICES REQUIRING REVIEW")
print("=" * 75)

print(

    con.execute("""
        SELECT

            district_name,

            market_name,

            display_name,

            daily_modal_price,

            recent_statewide_median,

            price_ratio,

            review_status

        FROM daily_price_comparison

        WHERE review_status <>
              'No extreme ratio detected'

        ORDER BY price_ratio DESC

    """).df().to_string(index=False)

)


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL PRICE UNIT REVIEW SUMMARY")
print("=" * 75)

for table in reports.values():

    count = con.execute(f"""
        SELECT COUNT(*) FROM {table}
    """).fetchone()[0]

    print(f"{table}: {count:,}")


print("Verified price units: 0")

print("Price conversions applied: 0")

print("Original records modified: 0")

print("Records deleted: 0")

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

con.close()

print("\n" + "=" * 75)
print("PRICE UNIT REVIEW PREPARATION COMPLETED")
print("=" * 75)
