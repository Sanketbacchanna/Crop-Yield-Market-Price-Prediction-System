
from pathlib import Path

import duckdb


ROOT = Path(__file__).resolve().parent

AUDIT = ROOT / "ml" / "market_price_audit"
DATASETS = ROOT / "ml" / "datasets"

OUTPUT = ROOT / "ml" / "market_price_data"
OUTPUT.mkdir(parents=True, exist_ok=True)


# =============================================
# INPUT FILES
# =============================================

FILES = {

    "historical":
        ROOT / "karnataka_historical_mandi_prices.csv",

    "locations":
        AUDIT / "mandi_location_mapping.csv",

    "commodities":
        AUDIT / "mandi_commodity_mapping.csv",

    "registry":
        AUDIT / "mandi_commodity_registry_final.csv",

    "outliers":
        AUDIT / "price_outlier_candidates.csv",

    "daily":
        DATASETS / "karnataka_daily_mandi_finalized.csv"

}

for name, path in FILES.items():

    if not path.exists():
        raise FileNotFoundError(path)


def sql_path(path):

    return path.as_posix().replace("'", "''")


print("=" * 75)
print("UNIFIED KARNATAKA MANDI DATA PREPARATION")
print("=" * 75)


# =============================================
# DUCKDB CONFIGURATION
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")
con.execute("SET threads = 2")

temp_dir = OUTPUT / "duckdb_temp"

con.execute(
    f"SET temp_directory = '{sql_path(temp_dir)}'"
)


# =============================================
# LOAD SOURCE VIEWS
# =============================================

for name, path in FILES.items():

    con.execute(f"""
        CREATE VIEW {name} AS
        SELECT *
        FROM read_csv_auto(
            '{sql_path(path)}',
            header = true
        )
    """)

historical_count = con.execute("""
    SELECT COUNT(*) FROM historical
""").fetchone()[0]

daily_count = con.execute("""
    SELECT COUNT(*) FROM daily
""").fetchone()[0]

print(
    "\nHistorical records:",
    f"{historical_count:,}"
)

print("Daily records:", daily_count)


# =============================================
# VALIDATE MAPPING UNIQUENESS
# =============================================

mapping_checks = {

    "Location mapping": """
        SELECT COUNT(*)
        FROM (
            SELECT
                TRIM(original_district),
                TRIM(original_market)
            FROM locations
            GROUP BY ALL
            HAVING COUNT(*) > 1
        )
    """,

    "Commodity mapping": """
        SELECT COUNT(*)
        FROM (
            SELECT
                TRIM(original_commodity),
                CAST(original_commodity_code AS VARCHAR)
            FROM commodities
            GROUP BY ALL
            HAVING COUNT(*) > 1
        )
    """,

    "Commodity registry": """
        SELECT COUNT(*)
        FROM (
            SELECT commodity_id
            FROM registry
            GROUP BY commodity_id
            HAVING COUNT(*) > 1
        )
    """

}

for label, query in mapping_checks.items():

    duplicates = con.execute(
        query
    ).fetchone()[0]

    print(
        f"{label} duplicate keys:",
        duplicates
    )

    if duplicates:

        raise ValueError(
            f"Duplicate keys in {label}"
        )


# =============================================
# CREATE HISTORICAL OUTLIER KEYS
# =============================================

con.execute("""
    CREATE TABLE outlier_keys AS

    SELECT DISTINCT

        TRIM(District) AS district,

        TRIM(Market) AS market,

        TRIM(Commodity) AS commodity,

        CAST(Commodity_Code AS VARCHAR)
            AS commodity_code,

        TRIM(Variety) AS variety,

        TRIM(Grade) AS grade,

        CAST(Arrival_Date AS DATE)
            AS arrival_date

    FROM outliers
""")


# =============================================
# NORMALIZE HISTORICAL RECORDS
# =============================================

print("\nNormalizing historical records...")

con.execute("""
    CREATE TABLE normalized_historical AS

    SELECT

        'Karnataka' AS state,

        h.District AS original_district,

        h.Market AS original_market,

        h.Commodity AS original_commodity,

        CAST(h.Commodity_Code AS VARCHAR)
            AS original_commodity_code,

        l.district_name,

        l.market_name,

        CASE
            WHEN l.district_name IS NOT NULL
             AND l.market_name IS NOT NULL

            THEN 'historical:'
                 || l.district_name
                 || ':'
                 || l.market_name
        END AS market_id,

        c.commodity_id,

        c.standard_commodity,

        c.display_name,

        r.commodity_category,

        r.forecast_scope,

        TRIM(h.Variety) AS variety,

        TRIM(h.Grade) AS grade,

        TRY_CAST(h.Arrival_Date AS DATE)
            AS arrival_date,

        TRY_CAST(h.Min_Price AS DOUBLE)
            AS min_price,

        TRY_CAST(h.Max_Price AS DOUBLE)
            AS max_price,

        TRY_CAST(h.Modal_Price AS DOUBLE)
            AS modal_price,

        'Historical CSV' AS source_type,

        'karnataka_historical_mandi_prices.csv'
            AS source_file,

        TRUE AS historical_market_match,

        FALSE AS source_verified,

        FALSE AS mapping_verified,

        'Unverified' AS price_currency,

        'Unknown' AS price_unit,

        FALSE AS unit_verified,

        CASE
            WHEN o.arrival_date IS NOT NULL
            THEN TRUE
            ELSE FALSE
        END AS extreme_price_candidate

    FROM historical h

    LEFT JOIN locations l

        ON TRIM(h.District) =
           TRIM(l.original_district)

        AND TRIM(h.Market) =
            TRIM(l.original_market)

    LEFT JOIN commodities c

        ON TRIM(h.Commodity) =
           TRIM(c.original_commodity)

        AND CAST(h.Commodity_Code AS VARCHAR) =
            CAST(c.original_commodity_code AS VARCHAR)

    LEFT JOIN registry r

        ON c.commodity_id = r.commodity_id

    LEFT JOIN outlier_keys o

        ON TRIM(h.District) = o.district

        AND TRIM(h.Market) = o.market

        AND TRIM(h.Commodity) = o.commodity

        AND CAST(h.Commodity_Code AS VARCHAR)
            = o.commodity_code

        AND TRIM(h.Variety) = o.variety

        AND TRIM(h.Grade) = o.grade

        AND TRY_CAST(h.Arrival_Date AS DATE)
            = o.arrival_date
""")


normalized_count = con.execute("""
    SELECT COUNT(*)
    FROM normalized_historical
""").fetchone()[0]

if normalized_count != historical_count:

    raise ValueError(
        "Historical record count changed during joins."
    )

print(
    "Normalized historical records:",
    f"{normalized_count:,}"
)


# =============================================
# PREPARE DAILY RECORDS
# =============================================

print("\nPreparing daily observations...")

con.execute("""
    CREATE TABLE normalized_daily AS

    SELECT

        'Karnataka' AS state,

        d.original_district,

        d.original_market,

        d.original_commodity,

        NULL::VARCHAR
            AS original_commodity_code,

        d.district_name,

        d.market_name,

        d.market_id,

        d.commodity_id,

        d.standard_commodity,

        d.display_name,

        r.commodity_category,

        r.forecast_scope,

        TRIM(d.variety) AS variety,

        TRIM(d.grade) AS grade,

        TRY_CAST(d.arrival_date AS DATE)
            AS arrival_date,

        TRY_CAST(d.min_price AS DOUBLE)
            AS min_price,

        TRY_CAST(d.max_price AS DOUBLE)
            AS max_price,

        TRY_CAST(d.modal_price AS DOUBLE)
            AS modal_price,

        'Daily CSV' AS source_type,

        d.source_file,

        d.historical_market_match,

        FALSE AS source_verified,

        FALSE AS mapping_verified,

        'Unverified' AS price_currency,

        'Unknown' AS price_unit,

        FALSE AS unit_verified,

        NULL::BOOLEAN
            AS extreme_price_candidate

    FROM daily d

    LEFT JOIN registry r

        ON d.commodity_id = r.commodity_id
""")


# =============================================
# COMBINE HISTORICAL AND DAILY DATA
# =============================================

print("\nCombining source datasets...")

con.execute("""
    CREATE TABLE combined_mandi AS

    SELECT * FROM normalized_historical

    UNION ALL

    SELECT * FROM normalized_daily
""")

combined_count = con.execute("""
    SELECT COUNT(*) FROM combined_mandi
""").fetchone()[0]

expected_count = historical_count + daily_count

if combined_count != expected_count:

    raise ValueError(
        "Combined record count does not match."
    )


# =============================================
# DATA QUALITY VALIDATION
# =============================================

con.execute("""
    CREATE TABLE quality_checked AS

    SELECT *,

        (
            district_name IS NOT NULL
            AND market_id IS NOT NULL
            AND commodity_id IS NOT NULL
            AND commodity_category IS NOT NULL
            AND variety IS NOT NULL
            AND grade IS NOT NULL
        ) AS mapping_complete,

        (
            arrival_date IS NOT NULL
        ) AS date_valid,

        COALESCE(
            ISFINITE(modal_price)

            AND modal_price > 0

            AND (
                min_price IS NULL

                OR (
                    ISFINITE(min_price)

                    AND min_price > 0

                    AND min_price <= modal_price
                )
            )

            AND (
                max_price IS NULL

                OR (
                    ISFINITE(max_price)

                    AND max_price > 0

                    AND max_price >= modal_price
                )
            ),

            FALSE

        ) AS price_valid,

        (
            min_price IS NULL
            OR max_price IS NULL
        ) AS price_bounds_missing

    FROM combined_mandi
""")


# =============================================
# NORMALIZED OBSERVATION COLLISIONS
# =============================================

print("\nChecking normalized observation keys...")

con.execute("""
    CREATE TABLE repeated_keys AS

    SELECT

        district_name,

        market_id,

        commodity_id,

        variety,

        grade,

        arrival_date,

        COUNT(*) AS record_count,

        COUNT(DISTINCT modal_price)
            AS distinct_modal_prices

    FROM quality_checked

    WHERE mapping_complete
      AND date_valid

    GROUP BY

        district_name,

        market_id,

        commodity_id,

        variety,

        grade,

        arrival_date

    HAVING COUNT(*) > 1
""")


# =============================================
# FINAL STAGING STATUS
# =============================================

con.execute("""
    CREATE TABLE final_mandi AS

    SELECT

        q.*,

        CASE
            WHEN k.record_count IS NOT NULL
            THEN TRUE
            ELSE FALSE
        END AS repeated_observation_key,

        CASE

            WHEN NOT q.mapping_complete
            THEN 'Mapping review required'

            WHEN NOT q.date_valid
            THEN 'Invalid date'

            WHEN NOT q.price_valid
            THEN 'Invalid price'

            WHEN k.record_count IS NOT NULL
            THEN 'Repeated normalized key'

            WHEN q.extreme_price_candidate = TRUE
            THEN 'Extreme price review required'

            WHEN q.forecast_scope =
                 'Manual review required'
            THEN 'Commodity review required'

            WHEN q.standard_commodity = 'Moath Dal'
            THEN 'Commodity code conflict'

            WHEN NOT q.historical_market_match
            THEN 'Separate market identity'

            WHEN q.forecast_scope =
                 'Outside primary crop scope'
            THEN 'Outside primary crop scope'

            WHEN q.source_type = 'Daily CSV'
            THEN 'Daily outlier review pending'

            ELSE 'Pending unit verification'

        END AS quality_status,

        FALSE AS training_eligible,

        FALSE AS profitability_eligible

    FROM quality_checked q

    LEFT JOIN repeated_keys k

        ON q.district_name = k.district_name

        AND q.market_id = k.market_id

        AND q.commodity_id = k.commodity_id

        AND q.variety = k.variety

        AND q.grade = k.grade

        AND q.arrival_date = k.arrival_date
""")


# =============================================
# VALIDATE FINAL RECORD COUNT
# =============================================

final_count = con.execute("""
    SELECT COUNT(*) FROM final_mandi
""").fetchone()[0]

if final_count != expected_count:

    raise ValueError(
        "Final dataset record count changed."
    )


# =============================================
# SAVE PARQUET DATASET
# =============================================

output_file = (
    OUTPUT / "karnataka_mandi_unified.parquet"
)

print("\nSaving unified Parquet dataset...")

con.execute(f"""
    COPY final_mandi

    TO '{sql_path(output_file)}'

    (FORMAT PARQUET, COMPRESSION ZSTD)
""")


# =============================================
# GENERATE AUDIT REPORTS
# =============================================

reports = {

    "unified_mandi_quality_summary.csv": """
        SELECT
            quality_status,
            COUNT(*) AS total_records
        FROM final_mandi
        GROUP BY quality_status
        ORDER BY total_records DESC
    """,

    "unified_mandi_district_coverage.csv": """
        SELECT
            district_name,
            COUNT(*) AS total_records,
            COUNT(DISTINCT market_id) AS markets,
            COUNT(DISTINCT commodity_id) AS commodities,
            MIN(arrival_date) AS first_date,
            MAX(arrival_date) AS latest_date
        FROM final_mandi
        GROUP BY district_name
        ORDER BY district_name
    """,

    "unified_mandi_commodity_coverage.csv": """
        SELECT
            commodity_id,
            display_name,
            commodity_category,
            forecast_scope,
            COUNT(*) AS total_records,
            COUNT(DISTINCT district_name) AS districts,
            MIN(arrival_date) AS first_date,
            MAX(arrival_date) AS latest_date
        FROM final_mandi
        GROUP BY ALL
        ORDER BY total_records DESC
    """,

    "unified_mandi_repeated_keys.csv": """
        SELECT * FROM repeated_keys
    """,

    "unified_mandi_source_summary.csv": """
        SELECT
            source_type,
            COUNT(*) AS total_records,
            MIN(arrival_date) AS first_date,
            MAX(arrival_date) AS latest_date
        FROM final_mandi
        GROUP BY source_type
    """

}

for filename, query in reports.items():

    report_path = AUDIT / filename

    con.execute(f"""
        COPY ({query})

        TO '{sql_path(report_path)}'

        (HEADER, DELIMITER ',')
    """)


# =============================================
# PRINT QUALITY SUMMARY
# =============================================

print("\n" + "=" * 75)
print("UNIFIED DATA QUALITY SUMMARY")
print("=" * 75)

print(

    con.execute(
        reports["unified_mandi_quality_summary.csv"]
    ).df().to_string(index=False)

)


# =============================================
# PRINT FINAL STATISTICS
# =============================================

summary = con.execute("""
    SELECT

        COUNT(*) AS total_records,

        COUNT(DISTINCT district_name)
            AS districts,

        COUNT(DISTINCT market_id)
            AS market_identities,

        COUNT(DISTINCT commodity_id)
            AS commodity_identities,

        MIN(arrival_date) AS earliest_date,

        MAX(arrival_date) AS latest_date,

        COUNT(*) FILTER (
            WHERE NOT mapping_complete
        ) AS incomplete_mappings,

        COUNT(*) FILTER (
            WHERE NOT price_valid
        ) AS invalid_prices,

        COUNT(*) FILTER (
            WHERE NOT date_valid
        ) AS invalid_dates,

        COUNT(*) FILTER (
            WHERE price_bounds_missing
        ) AS missing_price_bounds,

        COUNT(*) FILTER (
            WHERE extreme_price_candidate = TRUE
        ) AS extreme_price_candidates,

        COUNT(*) FILTER (
            WHERE repeated_observation_key
        ) AS repeated_key_records,

        COUNT(*) FILTER (
            WHERE unit_verified
        ) AS verified_unit_records,

        COUNT(*) FILTER (
            WHERE training_eligible
        ) AS training_eligible_records

    FROM final_mandi
""").df()

print("\n" + "=" * 75)
print("FINAL UNIFIED MANDI DATASET SUMMARY")
print("=" * 75)

for column in summary.columns:

    print(
        f"{column}: {summary.iloc[0][column]}"
    )

print("\nHistorical records:", f"{historical_count:,}")

print("Daily records:", daily_count)

print("Combined records:", f"{final_count:,}")

print("Records deleted: 0")

print(
    "Parquet file size:",
    round(
        output_file.stat().st_size / (1024 ** 2),
        2
    ),
    "MiB"
)

print("\nUnified dataset saved to:")
print(output_file.resolve())

print("\nReports saved to:")
print(AUDIT.resolve())

con.close()

print("\n" + "=" * 75)
print("UNIFIED MANDI DATA PREPARATION COMPLETED")
print("=" * 75)
