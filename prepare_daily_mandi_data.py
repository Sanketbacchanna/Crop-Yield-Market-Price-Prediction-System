
from pathlib import Path
import re

import numpy as np
import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

DATASETS_DIR = PROJECT_ROOT / "ml" / "datasets"
AUDIT_DIR = PROJECT_ROOT / "ml" / "market_price_audit"

FILES = [
    DATASETS_DIR / "mandi_daily_prices.csv",
    DATASETS_DIR / "mandi_daily_2026_11_28.csv"
]

OUTPUT_PATH = (
    DATASETS_DIR / "karnataka_daily_mandi_normalized.csv"
)


# =============================================
# LOAD EXISTING MAPPING FILES
# =============================================

location_mapping = pd.read_csv(
    AUDIT_DIR / "mandi_location_mapping.csv"
)

commodity_mapping = pd.read_csv(
    AUDIT_DIR / "mandi_commodity_mapping.csv",
    dtype={"original_commodity_code": str}
)

yield_data = pd.read_csv(
    DATASETS_DIR / "karnataka_yield_advanced_cleaned.csv",
    usecols=["district_name"]
)

valid_districts = set(
    yield_data["district_name"].unique()
)


# =============================================
# NORMALIZATION HELPERS
# =============================================

def normalize_key(value):

    return re.sub(
        r"\s+",
        "",
        str(value).strip().casefold()
    )


def market_key(value):

    value = str(value).strip()

    value = re.sub(
        r"\s+APMC$",
        "",
        value,
        flags=re.IGNORECASE
    )

    return normalize_key(value)


DISTRICT_ALIASES = {
    "Bengaluru South": "Ramanagara",
    "Davangere": "Davanagere",
    "Bagalkote": "Bagalkot",
    "Chikkaballapura": "Chikkaballapur",
    "Belgaum": "Belagavi",
    "Bellary": "Ballari",
    "Bijapur": "Vijayapura",
    "Mysore": "Mysuru",
    "Shimoga": "Shivamogga",
    "Tumkur": "Tumakuru",
    "Yadgiri": "Yadgir",
    "Kalburgi": "Kalaburagi",
    "Chikmagalur": "Chikkamagaluru"
}


district_lookup = {
    normalize_key(name): name
    for name in valid_districts
}

district_lookup.update({
    normalize_key(old): new
    for old, new in DISTRICT_ALIASES.items()
})


def normalize_district(value):

    return district_lookup.get(
        normalize_key(value)
    )


# =============================================
# BUILD MARKET LOOKUP
# =============================================

market_lookup = {}

for row in location_mapping.itertuples(index=False):

    for name in [
        row.original_market,
        row.market_name
    ]:

        key = (
            row.district_name,
            market_key(name)
        )

        market_lookup.setdefault(
            key, set()
        ).add(row.market_name)


def resolve_market(district, market):

    key = (
        district,
        market_key(market)
    )

    matches = market_lookup.get(key, set())

    if len(matches) == 1:
        return next(iter(matches)), "Proposed match"

    if len(matches) > 1:
        return None, "Ambiguous market"

    return None, "Unmapped market"


# =============================================
# BUILD COMMODITY LOOKUP
# =============================================

commodity_lookup = {}

commodity_details = {}

for row in commodity_mapping.itertuples(index=False):

    commodity_details[row.commodity_id] = {
        "standard_commodity": row.standard_commodity,
        "display_name": row.display_name
    }

    for name in [
        row.original_commodity,
        row.standard_commodity,
        row.display_name
    ]:

        key = normalize_key(name)

        commodity_lookup.setdefault(
            key, set()
        ).add(row.commodity_id)


def resolve_commodity(name):

    matches = commodity_lookup.get(
        normalize_key(name),
        set()
    )

    if len(matches) == 1:

        commodity_id = next(iter(matches))

        details = commodity_details[commodity_id]

        return (
            commodity_id,
            details["standard_commodity"],
            details["display_name"],
            "Proposed match"
        )

    if len(matches) > 1:

        return (
            None, None, None,
            "Ambiguous commodity"
        )

    return (
        None, None, None,
        "Unmapped commodity"
    )


# =============================================
# LOAD DAILY DATASETS
# =============================================

print("=" * 75)
print("KARNATAKA DAILY MANDI NORMALIZATION")
print("=" * 75)

frames = []

for file_path in FILES:

    if not file_path.exists():
        raise FileNotFoundError(file_path)

    df = pd.read_csv(file_path)

    df.columns = (
        df.columns.str.strip()
        .str.lower()
        .str.replace(" ", "_")
    )

    df = df.rename(columns={
        "min_x0020_price": "min_price",
        "max_x0020_price": "max_price",
        "modal_x0020_price": "modal_price"
    })

    required_columns = [
        "state",
        "district",
        "market",
        "commodity",
        "variety",
        "grade",
        "arrival_date",
        "min_price",
        "max_price",
        "modal_price"
    ]

    missing = set(required_columns) - set(df.columns)

    if missing:
        raise ValueError(
            f"Missing columns: {missing}"
        )

    df = df[
        df["state"].astype(str)
        .str.strip()
        .str.casefold()
        .eq("karnataka")
    ].copy()

    df["source_file"] = file_path.name

    print(
        f"{file_path.name}: "
        f"{len(df):,} Karnataka records"
    )

    frames.append(df)


daily = pd.concat(
    frames,
    ignore_index=True
)

original_count = len(daily)


# =============================================
# PRESERVE ORIGINAL VALUES
# =============================================

for column in [
    "district",
    "market",
    "commodity",
    "arrival_date",
    "min_price",
    "max_price",
    "modal_price"
]:

    daily[f"original_{column}"] = daily[column]


# =============================================
# NORMALIZE DATES AND PRICES
# =============================================

daily["arrival_date"] = pd.to_datetime(
    daily["arrival_date"],
    format="mixed",
    dayfirst=True,
    errors="coerce"
)

price_columns = [
    "min_price",
    "max_price",
    "modal_price"
]

for column in price_columns:

    daily[column] = pd.to_numeric(
        daily[column],
        errors="coerce"
    )


# =============================================
# NORMALIZE DISTRICTS
# =============================================

daily["district_name"] = (
    daily["district"]
    .apply(normalize_district)
)


# =============================================
# NORMALIZE MARKETS
# =============================================

market_results = [

    resolve_market(
        row.district_name,
        row.market
    )

    for row in daily.itertuples(index=False)

]

daily[
    ["market_name", "market_mapping_status"]
] = pd.DataFrame(
    market_results,
    index=daily.index
)


# =============================================
# NORMALIZE COMMODITIES
# =============================================

commodity_results = [

    resolve_commodity(name)

    for name in daily["commodity"]

]

daily[
    [
        "commodity_id",
        "standard_commodity",
        "display_name",
        "commodity_mapping_status"
    ]
] = pd.DataFrame(
    commodity_results,
    index=daily.index
)


# =============================================
# PRICE QUALITY VALIDATION
# =============================================

finite_prices = np.isfinite(
    daily[price_columns]
).all(axis=1)

valid_prices = (

    finite_prices

    & (daily["min_price"] > 0)

    & (daily["max_price"] > 0)

    & (daily["modal_price"] > 0)

    & (
        daily["min_price"]
        <= daily["modal_price"]
    )

    & (
        daily["modal_price"]
        <= daily["max_price"]
    )

)

daily["price_valid"] = valid_prices

daily["date_valid"] = (
    daily["arrival_date"].notna()
)

daily["district_mapped"] = (
    daily["district_name"].notna()
)

daily["market_mapped"] = (
    daily["market_name"].notna()
)

daily["commodity_mapped"] = (
    daily["commodity_id"].notna()
)


# =============================================
# CHECK NORMALIZED OBSERVATION KEYS
# =============================================

observation_keys = [
    "district_name",
    "market_name",
    "commodity_id",
    "variety",
    "grade",
    "arrival_date"
]

complete_keys = (
    daily[observation_keys]
    .notna()
    .all(axis=1)
)

daily["repeated_observation_key"] = False

daily.loc[
    complete_keys,
    "repeated_observation_key"
] = daily.loc[
    complete_keys
].duplicated(
    subset=observation_keys,
    keep=False
)


# =============================================
# DATA QUALITY STATUS
# =============================================

daily["mapping_ready"] = (

    daily["price_valid"]

    & daily["date_valid"]

    & daily["district_mapped"]

    & daily["market_mapped"]

    & daily["commodity_mapped"]

    & ~daily["repeated_observation_key"]

)

daily["quality_status"] = np.where(

    daily["mapping_ready"],

    "Provisional mapping complete",

    "Requires review"

)


# =============================================
# SOURCE AND UNIT INFORMATION
# =============================================

daily["source"] = "AGMARKNET / Data.gov.in"

daily["source_verified"] = False

daily["mapping_verified"] = False

daily["price_currency"] = "Unverified"

daily["price_unit"] = "Unknown"

daily["unit_verified"] = False

daily["training_eligible"] = False

daily["profitability_eligible"] = False


# =============================================
# DISTRICT COVERAGE REPORT
# =============================================

district_coverage = (

    daily.groupby(
        "district_name",
        dropna=False
    )

    .agg(

        total_records=(
            "commodity", "size"
        ),

        markets=(
            "market_name", "nunique"
        ),

        commodities=(
            "commodity_id", "nunique"
        ),

        latest_date=(
            "arrival_date", "max"
        )

    )

    .reset_index()

    .sort_values(
        "total_records",
        ascending=False
    )

)


# =============================================
# REVIEW REPORTS
# =============================================

unmapped_districts = daily[
    ~daily["district_mapped"]
].copy()

unmapped_markets = daily[
    ~daily["market_mapped"]
].copy()

unmapped_commodities = daily[
    ~daily["commodity_mapped"]
].copy()

invalid_prices = daily[
    ~daily["price_valid"]
].copy()

repeated_observations = daily[
    daily["repeated_observation_key"]
].copy()

review_records = daily[
    ~daily["mapping_ready"]
].copy()


# =============================================
# SAVE ALL RECORDS
# =============================================

if len(daily) != original_count:

    raise ValueError(
        "Record count changed during normalization."
    )

daily.to_csv(
    OUTPUT_PATH,
    index=False,
    date_format="%Y-%m-%d"
)

reports = {

    "daily_mandi_district_coverage.csv":
        district_coverage,

    "daily_mandi_unmapped_districts.csv":
        unmapped_districts,

    "daily_mandi_unmapped_markets.csv":
        unmapped_markets,

    "daily_mandi_unmapped_commodities.csv":
        unmapped_commodities,

    "daily_mandi_invalid_prices.csv":
        invalid_prices,

    "daily_mandi_repeated_observations.csv":
        repeated_observations,

    "daily_mandi_review_records.csv":
        review_records

}

for filename, dataframe in reports.items():

    dataframe.to_csv(
        AUDIT_DIR / filename,
        index=False
    )


# =============================================
# PRINT DISTRICT COVERAGE
# =============================================

print("\n" + "=" * 75)
print("NORMALIZED DISTRICT COVERAGE")
print("=" * 75)

print(
    district_coverage.to_string(index=False)
)


# =============================================
# PRINT UNMAPPED MARKETS
# =============================================

print("\n" + "=" * 75)
print("MARKETS REQUIRING REVIEW")
print("=" * 75)

print(

    unmapped_markets[
        [
            "district",
            "market",
            "market_mapping_status"
        ]
    ]

    .drop_duplicates()

    .to_string(index=False)

)


# =============================================
# PRINT UNMAPPED COMMODITIES
# =============================================

print("\n" + "=" * 75)
print("COMMODITIES REQUIRING REVIEW")
print("=" * 75)

print(

    unmapped_commodities[
        [
            "commodity",
            "commodity_mapping_status"
        ]
    ]

    .drop_duplicates()

    .to_string(index=False)

)


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL DAILY MANDI NORMALIZATION SUMMARY")
print("=" * 75)

print("Original records:", original_count)

print("Records preserved:", len(daily))

print(
    "Normalized districts:",
    daily["district_name"].nunique()
)

print(
    "Normalized markets:",
    daily[
        ["district_name", "market_name"]
    ].dropna().drop_duplicates().shape[0]
)

print(
    "Normalized commodity identities:",
    daily["commodity_id"].nunique()
)

print(
    "Unmapped district records:",
    len(unmapped_districts)
)

print(
    "Unmapped market records:",
    len(unmapped_markets)
)

print(
    "Unmapped commodity records:",
    len(unmapped_commodities)
)

print(
    "Invalid price records:",
    len(invalid_prices)
)

print(
    "Invalid date records:",
    int((~daily["date_valid"]).sum())
)

print(
    "Repeated observation records:",
    len(repeated_observations)
)

print(
    "Provisional mapping complete:",
    int(daily["mapping_ready"].sum())
)

print(
    "Records requiring review:",
    len(review_records)
)

print(
    "Verified price units:",
    int(daily["unit_verified"].sum())
)

print(
    "Training eligible records:",
    int(daily["training_eligible"].sum())
)

print("Records deleted: 0")

print("\nReporting dates:")

print(
    daily["arrival_date"]
    .dt.date.value_counts()
    .sort_index()
)

print("\nNormalized dataset saved to:")
print(OUTPUT_PATH.resolve())

print("\nAudit reports saved to:")
print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("DAILY MANDI NORMALIZATION COMPLETED")
print("=" * 75)
