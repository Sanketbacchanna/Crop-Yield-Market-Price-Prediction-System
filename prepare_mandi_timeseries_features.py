
from pathlib import Path
import duckdb


ROOT = Path(__file__).resolve().parent

DATA_DIR = ROOT / "ml" / "market_price_data"
AUDIT_DIR = ROOT / "ml" / "market_price_audit"

SOURCE = DATA_DIR / "karnataka_mandi_unified.parquet"

CANDIDATES = (
    AUDIT_DIR / "exploratory_forecast_candidates.csv"
)

OUTPUT = DATA_DIR / "mandi_timeseries_features.parquet"

for path in [SOURCE, CANDIDATES]:
    if not path.exists():
        raise FileNotFoundError(path)


def sql_path(path):
    return path.as_posix().replace("'", "''")


print("=" * 75)
print("MANDI TIME-SERIES FEATURE ENGINEERING")
print("=" * 75)


# =============================================
# DATABASE CONNECTION
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")
con.execute("SET threads = 2")

con.execute(f"""
    SET temp_directory =
    '{sql_path(DATA_DIR / "duckdb_temp")}'
""")


# =============================================
# LOAD SOURCE DATA
# =============================================

con.execute(f"""
    CREATE VIEW mandi AS
    SELECT *
    FROM read_parquet('{sql_path(SOURCE)}')
""")

con.execute(f"""
    CREATE TABLE candidates AS

    SELECT DISTINCT
        district_name,
        commodity_id

    FROM read_csv_auto(
        '{sql_path(CANDIDATES)}',
        header = true
    )
""")

candidate_count = con.execute("""
    SELECT COUNT(*) FROM candidates
""").fetchone()[0]

print("District-commodity candidates:", candidate_count)


# =============================================
# SELECT HISTORICAL PRICE OBSERVATIONS
# =============================================

# Preserve individual market, variety and
# grade identities to reduce mixing risks.
#
# November snapshots are excluded from
# initial training because of the data gap.

con.execute("""
    CREATE TABLE historical_prices AS

    SELECT

        m.district_name,

        m.market_id,

        m.market_name,

        m.commodity_id,

        m.display_name,

        m.variety,

        m.grade,

        m.arrival_date,

        m.modal_price

    FROM mandi m

    INNER JOIN candidates c

        ON m.district_name = c.district_name

        AND m.commodity_id = c.commodity_id

    WHERE m.source_type = 'Historical CSV'

      AND m.mapping_complete

      AND m.price_valid

      AND m.date_valid

      AND NOT m.repeated_observation_key

      AND m.extreme_price_candidate = FALSE

      AND m.forecast_scope IN (
          'Primary crop',
          'Agricultural product'
      )

      AND m.standard_commodity <> 'Moath Dal'
""")


print("\nHistorical observations selected:")

print(
    con.execute("""
        SELECT COUNT(*)
        FROM historical_prices
    """).fetchone()[0]
)


# =============================================
# CREATE INDIVIDUAL PRICE SERIES
# =============================================

con.execute("""
    CREATE TABLE price_series AS

    SELECT

        DENSE_RANK() OVER (

            ORDER BY
                district_name,
                market_id,
                commodity_id,
                variety,
                grade

        ) AS series_id,

        *

    FROM historical_prices
""")


# =============================================
# SELECT SERIES WITH SUFFICIENT DATA
# =============================================

con.execute("""
    CREATE TABLE series_support AS

    SELECT

        series_id,

        district_name,

        market_name,

        commodity_id,

        display_name,

        variety,

        grade,

        COUNT(*) AS reporting_days,

        MIN(arrival_date) AS first_date,

        MAX(arrival_date) AS latest_date

    FROM price_series

    GROUP BY ALL

    HAVING COUNT(*) >= 180
""")


print("\nIndividual candidate series:")

print(
    con.execute("""
        SELECT COUNT(*)
        FROM series_support
    """).fetchone()[0]
)


con.execute("""
    CREATE TABLE eligible_prices AS

    SELECT p.*

    FROM price_series p

    INNER JOIN series_support s

        ON p.series_id = s.series_id
""")


# =============================================
# VALIDATE UNIQUE SERIES-DATE KEYS
# =============================================

duplicate_keys = con.execute("""
    SELECT COUNT(*)
    FROM (

        SELECT
            series_id,
            arrival_date

        FROM eligible_prices

        GROUP BY ALL

        HAVING COUNT(*) > 1
    )
""").fetchone()[0]

if duplicate_keys:

    raise ValueError(
        "Duplicate series-date keys detected."
    )


# =============================================
# CREATE HISTORICAL ROLLING FEATURES
# =============================================

print("\nGenerating rolling price features...")

con.execute("""
    CREATE TABLE rolling_features AS

    SELECT

        *,

        YEAR(arrival_date) AS year,

        MONTH(arrival_date) AS month,

        DAYOFWEEK(arrival_date) AS day_of_week,

        AVG(modal_price) OVER (

            PARTITION BY series_id

            ORDER BY arrival_date

            RANGE BETWEEN

                INTERVAL 7 DAY PRECEDING

                AND INTERVAL 1 DAY PRECEDING

        ) AS rolling_mean_7,

        AVG(modal_price) OVER (

            PARTITION BY series_id

            ORDER BY arrival_date

            RANGE BETWEEN

                INTERVAL 30 DAY PRECEDING

                AND INTERVAL 1 DAY PRECEDING

        ) AS rolling_mean_30,

        STDDEV_SAMP(modal_price) OVER (

            PARTITION BY series_id

            ORDER BY arrival_date

            RANGE BETWEEN

                INTERVAL 7 DAY PRECEDING

                AND INTERVAL 1 DAY PRECEDING

        ) AS rolling_std_7,

        COUNT(modal_price) OVER (

            PARTITION BY series_id

            ORDER BY arrival_date

            RANGE BETWEEN

                INTERVAL 7 DAY PRECEDING

                AND INTERVAL 1 DAY PRECEDING

        ) AS observations_last_7,

        COUNT(modal_price) OVER (

            PARTITION BY series_id

            ORDER BY arrival_date

            RANGE BETWEEN

                INTERVAL 30 DAY PRECEDING

                AND INTERVAL 1 DAY PRECEDING

        ) AS observations_last_30,

        DATE_DIFF(

            'day',

            LAG(arrival_date) OVER (

                PARTITION BY series_id

                ORDER BY arrival_date

            ),

            arrival_date

        ) AS days_since_previous_observation

    FROM eligible_prices
""")


# =============================================
# CREATE EXACT CALENDAR LAG FEATURES
# =============================================

print("\nGenerating lag prices and future targets...")

con.execute("""
    CREATE TABLE timeseries_features AS

    SELECT

        p.*,

        l1.modal_price AS lag_1,

        l7.modal_price AS lag_7,

        l14.modal_price AS lag_14,

        l30.modal_price AS lag_30,

        t7.modal_price AS target_7,

        t15.modal_price AS target_15,

        t30.modal_price AS target_30,

        CAST(
            p.arrival_date + INTERVAL 7 DAY
            AS DATE
        ) AS target_date_7,

        CAST(
            p.arrival_date + INTERVAL 15 DAY
            AS DATE
        ) AS target_date_15,

        CAST(
            p.arrival_date + INTERVAL 30 DAY
            AS DATE
        ) AS target_date_30,

        'Unknown' AS price_unit,

        FALSE AS unit_verified,

        TRUE AS exploratory_only,

        FALSE AS production_training_eligible

    FROM rolling_features p

    LEFT JOIN eligible_prices l1

        ON p.series_id = l1.series_id

        AND l1.arrival_date =
            p.arrival_date - INTERVAL 1 DAY

    LEFT JOIN eligible_prices l7

        ON p.series_id = l7.series_id

        AND l7.arrival_date =
            p.arrival_date - INTERVAL 7 DAY

    LEFT JOIN eligible_prices l14

        ON p.series_id = l14.series_id

        AND l14.arrival_date =
            p.arrival_date - INTERVAL 14 DAY

    LEFT JOIN eligible_prices l30

        ON p.series_id = l30.series_id

        AND l30.arrival_date =
            p.arrival_date - INTERVAL 30 DAY

    LEFT JOIN eligible_prices t7

        ON p.series_id = t7.series_id

        AND t7.arrival_date =
            p.arrival_date + INTERVAL 7 DAY

    LEFT JOIN eligible_prices t15

        ON p.series_id = t15.series_id

        AND t15.arrival_date =
            p.arrival_date + INTERVAL 15 DAY

    LEFT JOIN eligible_prices t30

        ON p.series_id = t30.series_id

        AND t30.arrival_date =
            p.arrival_date + INTERVAL 30 DAY
""")


# =============================================
# ASSIGN HORIZON ELIGIBILITY
# =============================================

con.execute("""
    CREATE TABLE final_features AS

    SELECT

        *,

        (

            observations_last_7 >= 2

            AND observations_last_30 >= 8

            AND rolling_mean_7 IS NOT NULL

            AND rolling_mean_30 IS NOT NULL

        ) AS sufficient_recent_history,

        (

            observations_last_7 >= 2

            AND observations_last_30 >= 8

            AND target_7 IS NOT NULL

        ) AS eligible_7,

        (

            observations_last_7 >= 2

            AND observations_last_30 >= 8

            AND target_15 IS NOT NULL

        ) AS eligible_15,

        (

            observations_last_7 >= 2

            AND observations_last_30 >= 8

            AND target_30 IS NOT NULL

        ) AS eligible_30

    FROM timeseries_features
""")


# =============================================
# GENERATE HORIZON COVERAGE REPORT
# =============================================

con.execute("""
    CREATE TABLE horizon_coverage AS

    SELECT

        series_id,

        district_name,

        market_name,

        commodity_id,

        display_name,

        variety,

        grade,

        COUNT(*) AS total_records,

        COUNT(*) FILTER (
            WHERE eligible_7
        ) AS samples_7,

        COUNT(*) FILTER (
            WHERE eligible_15
        ) AS samples_15,

        COUNT(*) FILTER (
            WHERE eligible_30
        ) AS samples_30,

        MIN(arrival_date) AS first_date,

        MAX(arrival_date) AS latest_date

    FROM final_features

    GROUP BY ALL
""")


# =============================================
# SAVE FEATURE DATASET
# =============================================

print("\nSaving feature dataset...")

con.execute(f"""
    COPY final_features

    TO '{sql_path(OUTPUT)}'

    (FORMAT PARQUET, COMPRESSION ZSTD)
""")


# =============================================
# SAVE COVERAGE REPORTS
# =============================================

reports = {

    "timeseries_market_series_support.csv": """
        SELECT *
        FROM series_support
        ORDER BY reporting_days DESC
    """,

    "timeseries_horizon_coverage.csv": """
        SELECT *
        FROM horizon_coverage
        ORDER BY samples_7 DESC
    """,

    "timeseries_district_coverage.csv": """
        SELECT

            district_name,

            COUNT(DISTINCT series_id) AS series,

            COUNT(DISTINCT commodity_id)
                AS commodities,

            COUNT(*) FILTER (
                WHERE eligible_7
            ) AS samples_7,

            COUNT(*) FILTER (
                WHERE eligible_15
            ) AS samples_15,

            COUNT(*) FILTER (
                WHERE eligible_30
            ) AS samples_30

        FROM final_features

        GROUP BY district_name

        ORDER BY district_name
    """

}

for filename, query in reports.items():

    con.execute(f"""
        COPY ({query})

        TO '{sql_path(AUDIT_DIR / filename)}'

        (HEADER, DELIMITER ',')
    """)


# =============================================
# PRINT DISTRICT COVERAGE
# =============================================

print("\n" + "=" * 75)
print("TIME-SERIES DISTRICT COVERAGE")
print("=" * 75)

print(
    con.execute(
        reports["timeseries_district_coverage.csv"]
    ).df().to_string(index=False)
)


# =============================================
# PRINT MISSING FEATURE INFORMATION
# =============================================

print("\n" + "=" * 75)
print("MISSING FEATURE SUMMARY")
print("=" * 75)

for column in [

    "lag_1",
    "lag_7",
    "lag_14",
    "lag_30",
    "rolling_mean_7",
    "rolling_mean_30",
    "target_7",
    "target_15",
    "target_30"

]:

    count = con.execute(f"""
        SELECT COUNT(*)
        FROM final_features
        WHERE {column} IS NULL
    """).fetchone()[0]

    print(f"{column}: {count:,}")


# =============================================
# PRINT FINAL SUMMARY
# =============================================

summary = con.execute("""
    SELECT

        COUNT(*) AS total_feature_records,

        COUNT(DISTINCT district_name)
            AS districts,

        COUNT(DISTINCT commodity_id)
            AS commodities,

        COUNT(DISTINCT series_id)
            AS market_variety_grade_series,

        COUNT(*) FILTER (
            WHERE sufficient_recent_history
        ) AS sufficient_history_records,

        COUNT(*) FILTER (
            WHERE eligible_7
        ) AS eligible_7_day_samples,

        COUNT(*) FILTER (
            WHERE eligible_15
        ) AS eligible_15_day_samples,

        COUNT(*) FILTER (
            WHERE eligible_30
        ) AS eligible_30_day_samples,

        MIN(arrival_date) AS earliest_date,

        MAX(arrival_date) AS latest_date

    FROM final_features
""").df()

print("\n" + "=" * 75)
print("FINAL TIME-SERIES FEATURE SUMMARY")
print("=" * 75)

for column in summary.columns:

    print(f"{column}: {summary.iloc[0][column]}")


print("\nMissing prices filled: 0")
print("Artificial prices generated: 0")
print("Verified price units: 0")
print("Production training approved: No")
print("Models trained: 0")
print("Original records modified: 0")

print(
    "Feature dataset size:",
    round(
        OUTPUT.stat().st_size / (1024 ** 2),
        2
    ),
    "MiB"
)

print("\nFeature dataset saved to:")
print(OUTPUT.resolve())

print("\nAudit reports saved to:")
print(AUDIT_DIR.resolve())

con.close()

print("\n" + "=" * 75)
print("TIME-SERIES FEATURE ENGINEERING COMPLETED")
print("=" * 75)
