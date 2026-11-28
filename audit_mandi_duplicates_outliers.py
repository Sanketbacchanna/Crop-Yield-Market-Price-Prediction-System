
from pathlib import Path

import duckdb


PROJECT_ROOT = Path(__file__).resolve().parent

DATASET_PATH = (
    PROJECT_ROOT
    / "karnataka_historical_mandi_prices.csv"
)

OUTPUT_DIR = (
    PROJECT_ROOT
    / "ml"
    / "market_price_audit"
)

OUTPUT_DIR.mkdir(
    parents=True,
    exist_ok=True
)

if not DATASET_PATH.exists():
    raise FileNotFoundError(DATASET_PATH)


print("=" * 75)
print("MANDI DUPLICATE AND PRICE OUTLIER AUDIT")
print("=" * 75)


# =============================================
# CONNECT TO DUCKDB
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")
con.execute("SET threads = 2")

temp_path = (
    OUTPUT_DIR / "duckdb_temp"
).as_posix().replace("'", "''")

con.execute(
    f"SET temp_directory = '{temp_path}'"
)

csv_path = (
    DATASET_PATH.as_posix()
    .replace("'", "''")
)


# =============================================
# LOAD HISTORICAL DATA
# =============================================

print("\nLoading historical mandi dataset...")

con.execute(f"""
    CREATE TABLE mandi AS
    SELECT *
    FROM read_csv_auto(
        '{csv_path}',
        header = true
    )
""")

total_records = con.execute("""
    SELECT COUNT(*)
    FROM mandi
""").fetchone()[0]

print(
    f"Total records: {total_records:,}"
)


# =============================================
# EXACT DUPLICATE DETECTION
# =============================================

print("\nChecking exact duplicates...")

exact_duplicates = con.execute("""
    SELECT
        *,
        COUNT(*) AS duplicate_count
    FROM mandi
    GROUP BY ALL
    HAVING COUNT(*) > 1
""").df()

duplicate_groups = len(exact_duplicates)

extra_duplicate_records = int(
    (
        exact_duplicates["duplicate_count"] - 1
    ).sum()
)

print("\nEXACT DUPLICATE REPORT")
print("-" * 75)

print(
    "Duplicate groups:",
    duplicate_groups
)

print(
    "Extra duplicate records:",
    extra_duplicate_records
)


# =============================================
# SAME MARKET OBSERVATION KEY
# =============================================

print("\nChecking repeated observation keys...")

repeated_keys = con.execute("""
    SELECT
        State,
        District,
        Market,
        Commodity,
        Commodity_Code,
        Variety,
        Grade,
        Arrival_Date,

        COUNT(*) AS record_count,

        COUNT(
            DISTINCT Modal_Price
        ) AS distinct_modal_prices,

        MIN(Modal_Price) AS lowest_modal_price,

        MAX(Modal_Price) AS highest_modal_price

    FROM mandi

    GROUP BY
        State,
        District,
        Market,
        Commodity,
        Commodity_Code,
        Variety,
        Grade,
        Arrival_Date

    HAVING COUNT(*) > 1

    ORDER BY record_count DESC
""").df()

conflicting_prices = repeated_keys[
    repeated_keys["distinct_modal_prices"] > 1
].copy()

print("\nREPEATED OBSERVATION REPORT")
print("-" * 75)

print(
    "Repeated observation groups:",
    len(repeated_keys)
)

print(
    "Groups with different modal prices:",
    len(conflicting_prices)
)

print(
    "\nSample conflicting observations:"
)

print(
    conflicting_prices.head(15)
    .to_string(index=False)
)


# =============================================
# COMMODITY PRICE STATISTICS
# =============================================

print("\nCalculating commodity price statistics...")

con.execute("""
    CREATE TABLE commodity_stats AS

    SELECT
        Commodity,
        Commodity_Code,

        COUNT(*) AS total_records,

        MIN(Modal_Price) AS minimum_price,

        QUANTILE_CONT(
            Modal_Price, 0.01
        ) AS percentile_01,

        QUANTILE_CONT(
            Modal_Price, 0.25
        ) AS percentile_25,

        MEDIAN(Modal_Price) AS median_price,

        AVG(Modal_Price) AS average_price,

        QUANTILE_CONT(
            Modal_Price, 0.75
        ) AS percentile_75,

        QUANTILE_CONT(
            Modal_Price, 0.99
        ) AS percentile_99,

        MAX(Modal_Price) AS maximum_price,

        STDDEV_POP(
            Modal_Price
        ) AS price_stddev

    FROM mandi

    GROUP BY
        Commodity,
        Commodity_Code
""")

commodity_statistics = con.execute("""
    SELECT *
    FROM commodity_stats
    ORDER BY total_records DESC
""").df()

print("\nTOP 20 COMMODITY PRICE STATISTICS")
print("-" * 75)

print(
    commodity_statistics[
        [
            "Commodity",
            "total_records",
            "minimum_price",
            "median_price",
            "maximum_price"
        ]
    ].head(20).round(2).to_string(index=False)
)


# =============================================
# YEAR-SPECIFIC PRICE STATISTICS
# =============================================

print("\nCalculating yearly price statistics...")

con.execute("""
    CREATE TABLE yearly_stats AS

    SELECT
        Commodity,
        Commodity_Code,

        YEAR(
            CAST(Arrival_Date AS DATE)
        ) AS price_year,

        COUNT(*) AS total_records,

        MIN(Modal_Price) AS minimum_price,

        MEDIAN(Modal_Price) AS median_price,

        QUANTILE_CONT(
            Modal_Price, 0.01
        ) AS percentile_01,

        QUANTILE_CONT(
            Modal_Price, 0.99
        ) AS percentile_99,

        MAX(Modal_Price) AS maximum_price

    FROM mandi

    GROUP BY
        Commodity,
        Commodity_Code,
        price_year
""")

yearly_statistics = con.execute("""
    SELECT *
    FROM yearly_stats

    ORDER BY
        Commodity,
        price_year
""").df()


# =============================================
# EXTREME PRICE CANDIDATES
# =============================================

print("\nIdentifying extreme price candidates...")

con.execute("""
    CREATE TABLE outlier_candidates AS

    SELECT
        m.District,
        m.Market,
        m.Commodity,
        m.Commodity_Code,
        m.Variety,
        m.Grade,
        m.Arrival_Date,
        m.Min_Price,
        m.Max_Price,
        m.Modal_Price,

        s.price_year,
        s.total_records AS reference_records,
        s.median_price AS yearly_median_price,

        ROUND(
            m.Modal_Price /
            NULLIF(s.median_price, 0),
            4
        ) AS price_ratio,

        CASE

            WHEN m.Modal_Price <
                 s.median_price * 0.05

            THEN 'Extremely low price'

            WHEN m.Modal_Price >
                 s.median_price * 20

            THEN 'Extremely high price'

        END AS review_reason

    FROM mandi m

    JOIN yearly_stats s

        ON m.Commodity = s.Commodity

        AND m.Commodity_Code =
            s.Commodity_Code

        AND YEAR(
            CAST(m.Arrival_Date AS DATE)
        ) = s.price_year

    WHERE

        s.total_records >= 30

        AND s.median_price > 0

        AND (

            m.Modal_Price <
                s.median_price * 0.05

            OR

            m.Modal_Price >
                s.median_price * 20

        )
""")

outlier_count = con.execute("""
    SELECT COUNT(*)
    FROM outlier_candidates
""").fetchone()[0]

outlier_summary = con.execute("""
    SELECT
        Commodity,
        Commodity_Code,
        review_reason,
        COUNT(*) AS affected_records

    FROM outlier_candidates

    GROUP BY
        Commodity,
        Commodity_Code,
        review_reason

    ORDER BY affected_records DESC
""").df()

print("\nEXTREME PRICE REVIEW")
print("-" * 75)

print(
    "Price candidates requiring review:",
    f"{outlier_count:,}"
)

print(
    outlier_summary.head(25)
    .to_string(index=False)
)


# =============================================
# LOWEST AND HIGHEST PRICES
# =============================================

lowest_prices = con.execute("""
    SELECT
        District,
        Market,
        Commodity,
        Variety,
        Grade,
        Arrival_Date,
        Modal_Price

    FROM mandi

    ORDER BY Modal_Price ASC

    LIMIT 25
""").df()

highest_prices = con.execute("""
    SELECT
        District,
        Market,
        Commodity,
        Variety,
        Grade,
        Arrival_Date,
        Modal_Price

    FROM mandi

    ORDER BY Modal_Price DESC

    LIMIT 25
""").df()

print("\nLOWEST 25 MODAL PRICES")
print("-" * 75)

print(
    lowest_prices.to_string(index=False)
)

print("\nHIGHEST 25 MODAL PRICES")
print("-" * 75)

print(
    highest_prices.to_string(index=False)
)


# =============================================
# SAVE AUDIT REPORTS
# =============================================

reports = {

    "exact_duplicate_records.csv":
        exact_duplicates,

    "repeated_observation_keys.csv":
        repeated_keys,

    "conflicting_modal_prices.csv":
        conflicting_prices,

    "commodity_price_statistics.csv":
        commodity_statistics,

    "yearly_commodity_price_statistics.csv":
        yearly_statistics,

    "price_outlier_summary.csv":
        outlier_summary,

    "lowest_modal_prices.csv":
        lowest_prices,

    "highest_modal_prices.csv":
        highest_prices

}

for filename, dataframe in reports.items():

    dataframe.to_csv(
        OUTPUT_DIR / filename,
        index=False
    )

outlier_path = (
    OUTPUT_DIR
    / "price_outlier_candidates.csv"
).as_posix().replace("'", "''")

con.execute(f"""
    COPY outlier_candidates
    TO '{outlier_path}'
    (HEADER, DELIMITER ',')
""")


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL DUPLICATE AND OUTLIER AUDIT")
print("=" * 75)

print(
    "Total historical records:",
    f"{total_records:,}"
)

print(
    "Exact duplicate groups:",
    duplicate_groups
)

print(
    "Extra duplicate records:",
    extra_duplicate_records
)

print(
    "Repeated observation groups:",
    len(repeated_keys)
)

print(
    "Conflicting modal price groups:",
    len(conflicting_prices)
)

print(
    "Commodity price profiles:",
    len(commodity_statistics)
)

print(
    "Yearly commodity price profiles:",
    len(yearly_statistics)
)

print(
    "Extreme price candidates:",
    f"{outlier_count:,}"
)

print(
    "Records deleted:",
    0
)

print(
    "Reports generated:",
    len(reports) + 1
)

print("\nReports saved to:")
print(OUTPUT_DIR.resolve())

con.close()

print("\n" + "=" * 75)
print("DUPLICATE AND OUTLIER AUDIT COMPLETED")
print("=" * 75)
