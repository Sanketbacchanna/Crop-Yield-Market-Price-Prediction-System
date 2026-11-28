
from pathlib import Path

import duckdb


ROOT = Path(__file__).resolve().parent

DATA_DIR = ROOT / "ml" / "market_price_data"
AUDIT_DIR = ROOT / "ml" / "market_price_audit"

SOURCE = (
    DATA_DIR / "karnataka_mandi_unified.parquet"
)

if not SOURCE.exists():
    raise FileNotFoundError(SOURCE)


def sql_path(path):
    return path.as_posix().replace("'", "''")


print("=" * 75)
print("KARNATAKA MANDI FORECAST ELIGIBILITY")
print("=" * 75)


# =============================================
# DUCKDB CONFIGURATION
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")
con.execute("SET threads = 2")

con.execute(f"""
    SET temp_directory =
    '{sql_path(DATA_DIR / "duckdb_temp")}'
""")


# =============================================
# LOAD UNIFIED DATASET
# =============================================

con.execute(f"""
    CREATE VIEW mandi AS

    SELECT *

    FROM read_parquet(
        '{sql_path(SOURCE)}'
    )
""")


total_records = con.execute("""
    SELECT COUNT(*) FROM mandi
""").fetchone()[0]


historical_end_date = con.execute("""
    SELECT MAX(arrival_date)
    FROM mandi
    WHERE source_type = 'Historical CSV'
""").fetchone()[0]


latest_date = con.execute("""
    SELECT MAX(arrival_date)
    FROM mandi
""").fetchone()[0]


print("\nTotal records:", f"{total_records:,}")

print("Historical end date:", historical_end_date)

print("Latest observation:", latest_date)


# =============================================
# COMPLETE DISTRICT COMMODITY AVAILABILITY
# =============================================

print("\nPreparing commodity availability...")

con.execute("""
    CREATE TABLE commodity_availability AS

    SELECT

        district_name,

        commodity_id,

        display_name,

        commodity_category,

        forecast_scope,

        COUNT(*) AS total_records,

        COUNT(DISTINCT market_id)
            AS total_markets,

        COUNT(DISTINCT arrival_date)
            AS reporting_days,

        MIN(arrival_date)
            AS first_observation,

        MAX(arrival_date)
            AS latest_observation,

        COUNT(*) FILTER (
            WHERE source_type = 'Historical CSV'
        ) AS historical_records,

        COUNT(*) FILTER (
            WHERE source_type = 'Daily CSV'
        ) AS daily_records,

        COUNT(*) FILTER (
            WHERE unit_verified
        ) AS verified_unit_records

    FROM mandi

    WHERE mapping_complete
      AND date_valid
      AND price_valid

    GROUP BY ALL
""")


# =============================================
# SELECT STRUCTURALLY VALID HISTORICAL DATA
# =============================================

# This is only a candidate dataset.
# Unverified price units are NOT approved
# for production model training.

con.execute("""
    CREATE VIEW historical_candidates AS

    SELECT *

    FROM mandi

    WHERE source_type = 'Historical CSV'

      AND mapping_complete

      AND date_valid

      AND price_valid

      AND NOT repeated_observation_key

      AND extreme_price_candidate = FALSE

      AND forecast_scope IN (
          'Primary crop',
          'Agricultural product'
      )

      AND standard_commodity <> 'Moath Dal'
""")


candidate_count = con.execute("""
    SELECT COUNT(*)
    FROM historical_candidates
""").fetchone()[0]


print(
    "Structural historical candidates:",
    f"{candidate_count:,}"
)


# =============================================
# UNIQUE REPORTING DAYS
# =============================================

# We count dates instead of raw records.
# Multiple markets and varieties may report
# the same commodity on the same date.

print("\nCalculating historical reporting days...")

con.execute("""
    CREATE TABLE reporting_dates AS

    SELECT DISTINCT

        district_name,

        commodity_id,

        arrival_date

    FROM historical_candidates
""")


# =============================================
# CALCULATE REPORTING GAPS
# =============================================

con.execute("""
    CREATE TABLE reporting_gaps AS

    SELECT

        district_name,

        commodity_id,

        arrival_date,

        DATE_DIFF(

            'day',

            LAG(arrival_date) OVER (

                PARTITION BY

                    district_name,
                    commodity_id

                ORDER BY arrival_date

            ),

            arrival_date

        ) AS gap_days

    FROM reporting_dates
""")


# =============================================
# DISTRICT COMMODITY DATA SUPPORT
# =============================================

con.execute(f"""
    CREATE TABLE historical_support AS

    SELECT

        district_name,

        commodity_id,

        COUNT(*) AS historical_reporting_days,

        MIN(arrival_date)
            AS historical_first_date,

        MAX(arrival_date)
            AS historical_latest_date,

        COUNT(DISTINCT YEAR(arrival_date))
            AS reporting_years,

        DATE_DIFF(

            'day',

            MIN(arrival_date),

            MAX(arrival_date)

        ) + 1 AS calendar_span_days,

        ROUND(
            AVG(gap_days), 2
        ) AS average_reporting_gap,

        MEDIAN(gap_days)
            AS median_reporting_gap,

        MAX(gap_days)
            AS maximum_reporting_gap,

        COUNT(*) FILTER (

            WHERE gap_days > 30

        ) AS gaps_over_30_days,

        COUNT(*) FILTER (

            WHERE arrival_date >

                DATE '{historical_end_date:%Y-%m-%d}'
                - INTERVAL 365 DAY

        ) AS reporting_days_last_365,

        COUNT(*) FILTER (

            WHERE arrival_date >

                DATE '{historical_end_date:%Y-%m-%d}'
                - INTERVAL 90 DAY

        ) AS reporting_days_last_90,

        DATE_DIFF(

            'day',

            MAX(arrival_date),

            DATE '{historical_end_date:%Y-%m-%d}'

        ) AS days_since_historical_observation

    FROM reporting_gaps

    GROUP BY

        district_name,
        commodity_id
""")


# =============================================
# ASSIGN DATA SUPPORT LEVEL
# =============================================

print("\nAssessing forecasting data support...")

con.execute("""
    CREATE TABLE forecast_eligibility AS

    SELECT

        a.*,

        COALESCE(
            h.historical_reporting_days, 0
        ) AS historical_reporting_days,

        h.historical_first_date,

        h.historical_latest_date,

        COALESCE(
            h.reporting_years, 0
        ) AS reporting_years,

        h.calendar_span_days,

        ROUND(

            100.0 * h.historical_reporting_days

            / NULLIF(h.calendar_span_days, 0),

            2

        ) AS reporting_density_pct,

        h.average_reporting_gap,

        h.median_reporting_gap,

        h.maximum_reporting_gap,

        h.gaps_over_30_days,

        COALESCE(
            h.reporting_days_last_365, 0
        ) AS reporting_days_last_365,

        COALESCE(
            h.reporting_days_last_90, 0
        ) AS reporting_days_last_90,

        h.days_since_historical_observation,

        CASE

            WHEN h.historical_reporting_days >= 365
            THEN 'High'

            WHEN h.historical_reporting_days >= 180
            THEN 'Moderate'

            WHEN h.historical_reporting_days >= 90
            THEN 'Limited'

            ELSE 'Insufficient'

        END AS data_support,

        CASE

            WHEN h.days_since_historical_observation
                 <= 30

            THEN 'Recent at historical cutoff'

            WHEN h.days_since_historical_observation
                 <= 90

            THEN 'Reduced recency'

            WHEN h.days_since_historical_observation
                 IS NULL

            THEN 'No eligible historical data'

            ELSE 'Outdated at historical cutoff'

        END AS historical_recency,

        CASE

            WHEN a.forecast_scope NOT IN (

                'Primary crop',
                'Agricultural product'

            )

            THEN 'Outside initial forecasting scope'

            WHEN h.historical_reporting_days IS NULL

            THEN 'No structural candidates'

            WHEN h.historical_reporting_days < 90

            THEN 'Insufficient historical observations'

            WHEN h.reporting_days_last_365 < 30

            THEN 'Insufficient recent observations'

            WHEN h.days_since_historical_observation > 90

            THEN 'Historical series outdated'

            ELSE 'Candidate for exploratory evaluation'

        END AS assessment_status,

        FALSE AS production_training_eligible,

        FALSE AS profitability_eligible

    FROM commodity_availability a

    LEFT JOIN historical_support h

        ON a.district_name = h.district_name

        AND a.commodity_id = h.commodity_id
""")


# =============================================
# MARKET AND VARIETY LEVEL SUPPORT
# =============================================

# District-level availability alone does not
# establish that prices are comparable across
# different markets, varieties and grades.

con.execute("""
    CREATE TABLE market_series_support AS

    SELECT

        district_name,

        market_id,

        market_name,

        commodity_id,

        display_name,

        variety,

        grade,

        COUNT(*) AS total_records,

        COUNT(DISTINCT arrival_date)
            AS reporting_days,

        MIN(arrival_date)
            AS first_observation,

        MAX(arrival_date)
            AS latest_observation,

        COUNT(DISTINCT YEAR(arrival_date))
            AS reporting_years

    FROM historical_candidates

    GROUP BY ALL
""")


# =============================================
# DISTRICT SUMMARY
# =============================================

con.execute("""
    CREATE TABLE district_summary AS

    SELECT

        district_name,

        COUNT(*) AS commodity_identities,

        SUM(total_records)
            AS total_records,

        COUNT(*) FILTER (
            WHERE data_support = 'High'
        ) AS high_support,

        COUNT(*) FILTER (
            WHERE data_support = 'Moderate'
        ) AS moderate_support,

        COUNT(*) FILTER (
            WHERE data_support = 'Limited'
        ) AS limited_support,

        COUNT(*) FILTER (
            WHERE data_support = 'Insufficient'
        ) AS insufficient_support,

        COUNT(*) FILTER (

            WHERE assessment_status =
                'Candidate for exploratory evaluation'

        ) AS exploratory_candidates,

        COUNT(*) FILTER (
            WHERE daily_records > 0
        ) AS commodities_with_daily_observations

    FROM forecast_eligibility

    GROUP BY district_name

    ORDER BY district_name
""")


# =============================================
# COMMODITY SUMMARY
# =============================================

con.execute("""
    CREATE TABLE commodity_summary AS

    SELECT

        commodity_id,

        display_name,

        commodity_category,

        COUNT(DISTINCT district_name)
            AS available_districts,

        SUM(total_records)
            AS total_records,

        COUNT(*) FILTER (
            WHERE data_support = 'High'
        ) AS high_support_districts,

        COUNT(*) FILTER (

            WHERE assessment_status =
                'Candidate for exploratory evaluation'

        ) AS exploratory_candidate_districts

    FROM forecast_eligibility

    GROUP BY ALL

    ORDER BY total_records DESC
""")


# =============================================
# SAVE AUDIT REPORTS
# =============================================

reports = {

    "district_commodity_availability.csv": """
        SELECT *
        FROM commodity_availability
        ORDER BY district_name, display_name
    """,

    "district_commodity_forecast_eligibility.csv": """
        SELECT *
        FROM forecast_eligibility
        ORDER BY district_name, display_name
    """,

    "district_forecast_support_summary.csv": """
        SELECT *
        FROM district_summary
    """,

    "commodity_forecast_support_summary.csv": """
        SELECT *
        FROM commodity_summary
    """,

    "market_variety_series_support.csv": """
        SELECT *
        FROM market_series_support
        ORDER BY reporting_days DESC
    """,

    "exploratory_forecast_candidates.csv": """
        SELECT *
        FROM forecast_eligibility

        WHERE assessment_status =
            'Candidate for exploratory evaluation'

        ORDER BY historical_reporting_days DESC
    """,

    "forecast_assessment_status_summary.csv": """
        SELECT

            assessment_status,

            COUNT(*) AS combinations

        FROM forecast_eligibility

        GROUP BY assessment_status

        ORDER BY combinations DESC
    """

}


for filename, query in reports.items():

    output_path = AUDIT_DIR / filename

    con.execute(f"""
        COPY ({query})

        TO '{sql_path(output_path)}'

        (HEADER, DELIMITER ',')
    """)


# =============================================
# PRINT DISTRICT SUMMARY
# =============================================

print("\n" + "=" * 75)
print("DISTRICT-WISE FORECAST SUPPORT")
print("=" * 75)

print(

    con.execute("""
        SELECT *
        FROM district_summary
    """).df().to_string(index=False)

)


# =============================================
# PRINT DATA SUPPORT SUMMARY
# =============================================

print("\n" + "=" * 75)
print("HISTORICAL DATA SUPPORT SUMMARY")
print("=" * 75)

print(

    con.execute("""
        SELECT

            data_support,

            COUNT(*) AS combinations

        FROM forecast_eligibility

        GROUP BY data_support

        ORDER BY combinations DESC

    """).df().to_string(index=False)

)


# =============================================
# PRINT ASSESSMENT STATUS
# =============================================

print("\n" + "=" * 75)
print("FORECAST ASSESSMENT STATUS")
print("=" * 75)

print(

    con.execute(
        reports[
            "forecast_assessment_status_summary.csv"
        ]
    ).df().to_string(index=False)

)


# =============================================
# PRINT TOP COMMODITIES
# =============================================

print("\n" + "=" * 75)
print("TOP 20 COMMODITIES BY HISTORICAL COVERAGE")
print("=" * 75)

print(

    con.execute("""
        SELECT *
        FROM commodity_summary
        LIMIT 20
    """).df().to_string(index=False)

)


# =============================================
# FINAL SUMMARY
# =============================================

summary = con.execute("""
    SELECT

        COUNT(*) AS district_commodity_combinations,

        COUNT(DISTINCT district_name)
            AS districts,

        COUNT(DISTINCT commodity_id)
            AS commodity_identities,

        COUNT(*) FILTER (
            WHERE data_support = 'High'
        ) AS high_support_combinations,

        COUNT(*) FILTER (
            WHERE data_support = 'Moderate'
        ) AS moderate_support_combinations,

        COUNT(*) FILTER (
            WHERE data_support = 'Limited'
        ) AS limited_support_combinations,

        COUNT(*) FILTER (
            WHERE data_support = 'Insufficient'
        ) AS insufficient_support_combinations,

        COUNT(*) FILTER (

            WHERE assessment_status =
                'Candidate for exploratory evaluation'

        ) AS exploratory_candidates,

        COUNT(*) FILTER (
            WHERE production_training_eligible
        ) AS production_training_eligible,

        COUNT(*) FILTER (
            WHERE profitability_eligible
        ) AS profitability_eligible

    FROM forecast_eligibility
""").df()


print("\n" + "=" * 75)
print("FINAL FORECAST ELIGIBILITY SUMMARY")
print("=" * 75)

for column in summary.columns:

    print(
        f"{column}: {summary.iloc[0][column]}"
    )


market_series_count = con.execute("""
    SELECT COUNT(*)
    FROM market_series_support
""").fetchone()[0]


print(
    "Market-variety-grade series:",
    f"{market_series_count:,}"
)

print(
    "Historical structural candidate records:",
    f"{candidate_count:,}"
)

print(
    "Original unified records:",
    f"{total_records:,}"
)

print("Records deleted: 0")

print("Models trained: 0")

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

con.close()

print("\n" + "=" * 75)
print("FORECAST ELIGIBILITY ASSESSMENT COMPLETED")
print("=" * 75)
