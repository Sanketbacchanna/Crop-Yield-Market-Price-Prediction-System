
from pathlib import Path

import pandas as pd
import numpy as np


PROJECT_ROOT = Path(__file__).resolve().parent

DATASETS_DIR = PROJECT_ROOT / "ml" / "datasets"
AUDIT_DIR = PROJECT_ROOT / "ml" / "market_price_audit"

SOURCE_PATH = (
    DATASETS_DIR /
    "karnataka_daily_mandi_normalized.csv"
)

OUTPUT_PATH = (
    DATASETS_DIR /
    "karnataka_daily_mandi_finalized.csv"
)


# =============================================
# LOAD DATASETS
# =============================================

daily = pd.read_csv(SOURCE_PATH)

commodity_mapping = pd.read_csv(
    AUDIT_DIR / "mandi_commodity_mapping.csv",
    dtype={"original_commodity_code": str}
)

location_mapping = pd.read_csv(
    AUDIT_DIR / "mandi_location_mapping.csv"
)

original_count = len(daily)

original_prices = daily[
    ["min_price", "max_price", "modal_price"]
].copy()


print("=" * 75)
print("FINAL DAILY MANDI DATA PREPARATION")
print("=" * 75)

print("\nOriginal records:", original_count)


# =============================================
# REVIEWED PROVISIONAL MARKET ALIASES
# =============================================

MARKET_ALIASES = {

    (
        "Chamarajanagar",
        "Chamarajanagar APMC"
    ): {

        "market_name": "Chamaraj Nagar",

        "status": "Proposed historical alias",

        "historical_match": True

    },

    (
        "Koppal",
        "Kanakagiri APMC"
    ): {

        "market_name": "Kanakagiri",

        "status": "Separate market - verification pending",

        "historical_match": False

    },

    (
        "Shivamogga",
        "APMC THIRTHAHALLI"
    ): {

        "market_name": "Thirthahalli",

        "status": "Historical identity unresolved",

        "historical_match": False

    },

    (
        "Dharwad",
        "APMC Hubballi"
    ): {

        "market_name": "Hubballi",

        "status": "Historical identity unresolved",

        "historical_match": False

    }

}


# =============================================
# REVIEWED COMMODITY ALIASES
# =============================================

COMMODITY_ALIASES = {

    "Red gram/Arhar/Tur(whole)":
        "49:Arhar (Tur/Red Gram)(Whole)",

    "Red gram split/Arhar dal/Tur dal":
        "260:Arhar Dal (Tur Dal)"

}


# =============================================
# INITIALIZE TRACKING COLUMNS
# =============================================

daily["historical_market_match"] = (
    daily["market_name"].notna()
)

daily["market_alias_applied"] = False

daily["commodity_alias_applied"] = False

daily["market_identity_verified"] = False

daily["commodity_identity_verified"] = False

daily["market_name"] = (
    daily["market_name"].astype("object")
)

for column in [
    "commodity_id",
    "standard_commodity",
    "display_name"
]:

    daily[column] = daily[column].astype("object")


# =============================================
# APPLY MARKET ALIASES
# =============================================

print("\nAPPLYING MARKET ALIASES")
print("-" * 75)

market_updates = 0

for (district, original_market), details in (
    MARKET_ALIASES.items()
):

    mask = (

        daily["district_name"].eq(district)

        & daily["original_market"].eq(original_market)

        & daily["market_name"].isna()

    )

    if details["historical_match"]:

        existing_market = location_mapping[

            location_mapping["district_name"].eq(
                district
            )

            & location_mapping["market_name"].eq(
                details["market_name"]
            )

        ]

        if existing_market.empty:

            raise ValueError(
                f"Historical market not found: {details}"
            )

    count = int(mask.sum())

    daily.loc[
        mask, "market_name"
    ] = details["market_name"]

    daily.loc[
        mask, "market_mapping_status"
    ] = details["status"]

    daily.loc[
        mask, "historical_market_match"
    ] = details["historical_match"]

    daily.loc[
        mask, "market_alias_applied"
    ] = True

    market_updates += count

    print(
        f"{original_market} -> "
        f"{details['market_name']}: "
        f"{count} records"
    )


# =============================================
# APPLY COMMODITY ALIASES
# =============================================

print("\nAPPLYING COMMODITY ALIASES")
print("-" * 75)

commodity_updates = 0

for original_name, commodity_id in (
    COMMODITY_ALIASES.items()
):

    matches = commodity_mapping[

        commodity_mapping["commodity_id"]
        == commodity_id

    ][
        [
            "commodity_id",
            "standard_commodity",
            "display_name"
        ]
    ].drop_duplicates()

    if len(matches) != 1:

        raise ValueError(
            f"Invalid commodity identity: {commodity_id}"
        )

    details = matches.iloc[0]

    mask = (

        daily["original_commodity"].eq(original_name)

        & daily["commodity_id"].isna()

    )

    count = int(mask.sum())

    for column in [
        "commodity_id",
        "standard_commodity",
        "display_name"
    ]:

        daily.loc[
            mask, column
        ] = details[column]

    daily.loc[
        mask, "commodity_mapping_status"
    ] = "Proposed historical alias"

    daily.loc[
        mask, "commodity_alias_applied"
    ] = True

    commodity_updates += count

    print(
        f"{original_name} -> "
        f"{details['display_name']}: "
        f"{count} records"
    )


# =============================================
# REVALIDATE DATES AND PRICES
# =============================================

daily["arrival_date"] = pd.to_datetime(

    daily["arrival_date"],

    format="%Y-%m-%d",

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

daily["price_valid"] = (

    np.isfinite(daily[price_columns]).all(axis=1)

    & daily["min_price"].gt(0)

    & daily["max_price"].gt(0)

    & daily["modal_price"].gt(0)

    & daily["min_price"].le(daily["modal_price"])

    & daily["modal_price"].le(daily["max_price"])

)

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
# CREATE PROVISIONAL MARKET IDENTITIES
# =============================================

daily["market_id"] = pd.Series(
    pd.NA,
    index=daily.index,
    dtype="object"
)

complete_market = (

    daily["district_mapped"]

    & daily["market_mapped"]

)

historical_market = (

    complete_market

    & daily["historical_market_match"]

)

separate_market = (

    complete_market

    & ~daily["historical_market_match"]

)

daily.loc[
    historical_market, "market_id"
] = (

    "historical:"

    + daily.loc[
        historical_market, "district_name"
    ]

    + ":"

    + daily.loc[
        historical_market, "market_name"
    ]

)

daily.loc[
    separate_market, "market_id"
] = (

    "daily:"

    + daily.loc[
        separate_market, "district_name"
    ]

    + ":"

    + daily.loc[
        separate_market, "market_name"
    ]

)


# =============================================
# CHECK OBSERVATION KEYS
# =============================================

observation_keys = [

    "district_name",
    "market_id",
    "commodity_id",
    "variety",
    "grade",
    "arrival_date"

]

complete_keys = (
    daily[observation_keys].notna().all(axis=1)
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
# FINAL QUALITY STATUS
# =============================================

daily["mapping_ready"] = (

    daily["price_valid"]

    & daily["date_valid"]

    & complete_keys

    & ~daily["repeated_observation_key"]

)

daily["historical_integration_candidate"] = (

    daily["mapping_ready"]

    & daily["historical_market_match"]

)

daily["quality_status"] = np.select(

    [

        ~daily["mapping_ready"],

        ~daily["historical_market_match"]

    ],

    [

        "Requires data review",

        "Separate market - historical match pending"

    ],

    default="Provisional historical mapping complete"

)


# =============================================
# UNIT AND VERIFICATION SAFETY
# =============================================

daily["source_verified"] = False

daily["mapping_verified"] = False

daily["price_currency"] = "Unverified"

daily["price_unit"] = "Unknown"

daily["unit_verified"] = False

daily["training_eligible"] = False

daily["profitability_eligible"] = False


# =============================================
# PREPARE AUDIT REPORTS
# =============================================

separate_markets = daily[
    ~daily["historical_market_match"]
].copy()

remaining_review = daily[
    ~daily["mapping_ready"]
].copy()

alias_updates = daily[

    daily["market_alias_applied"]

    | daily["commodity_alias_applied"]

].copy()

district_coverage = (

    daily.groupby("district_name", dropna=False)

    .agg(

        total_records=("commodity", "size"),

        markets=("market_id", "nunique"),

        commodities=("commodity_id", "nunique"),

        latest_date=("arrival_date", "max")

    )

    .reset_index()

    .sort_values(
        "total_records",
        ascending=False
    )

)


# =============================================
# VALIDATE DATA PRESERVATION
# =============================================

if len(daily) != original_count:

    raise ValueError(
        "Record count changed unexpectedly."
    )

pd.testing.assert_frame_equal(

    original_prices,

    daily[price_columns],

    check_dtype=False

)


# =============================================
# SAVE FINALIZED STAGING DATASET
# =============================================

daily.to_csv(

    OUTPUT_PATH,

    index=False,

    date_format="%Y-%m-%d"

)

reports = {

    "daily_mandi_alias_updates.csv":
        alias_updates,

    "daily_mandi_separate_markets.csv":
        separate_markets,

    "daily_mandi_remaining_review.csv":
        remaining_review,

    "daily_mandi_final_district_coverage.csv":
        district_coverage

}

for filename, dataframe in reports.items():

    dataframe.to_csv(

        AUDIT_DIR / filename,

        index=False,

        date_format="%Y-%m-%d"

    )


# =============================================
# PRINT SEPARATE MARKET REPORT
# =============================================

print("\n" + "=" * 75)
print("MARKETS WITHOUT HISTORICAL CONFIRMATION")
print("=" * 75)

print(

    separate_markets.groupby(

        [
            "district_name",
            "market_name",
            "market_mapping_status"
        ],

        dropna=False

    ).size()

    .reset_index(name="total_records")

    .to_string(index=False)

)


# =============================================
# PRINT DISTRICT COVERAGE
# =============================================

print("\n" + "=" * 75)
print("FINAL DISTRICT COVERAGE")
print("=" * 75)

print(
    district_coverage.to_string(index=False)
)


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL DAILY MANDI DATA SUMMARY")
print("=" * 75)

print("Original records:", original_count)

print("Records preserved:", len(daily))

print("Market alias updates:", market_updates)

print("Commodity alias updates:", commodity_updates)

print(
    "Districts:",
    daily["district_name"].nunique()
)

print(
    "Market identities:",
    daily["market_id"].nunique()
)

print(
    "Commodity identities:",
    daily["commodity_id"].nunique()
)

print(
    "Unmapped districts:",
    int((~daily["district_mapped"]).sum())
)

print(
    "Unmapped markets:",
    int((~daily["market_mapped"]).sum())
)

print(
    "Unmapped commodities:",
    int((~daily["commodity_mapped"]).sum())
)

print(
    "Invalid prices:",
    int((~daily["price_valid"]).sum())
)

print(
    "Invalid dates:",
    int((~daily["date_valid"]).sum())
)

print(
    "Repeated observation records:",
    int(daily["repeated_observation_key"].sum())
)

print(
    "Staging-ready records:",
    int(daily["mapping_ready"].sum())
)

print(
    "Historical integration candidates:",
    int(
        daily[
            "historical_integration_candidate"
        ].sum()
    )
)

print(
    "Records with separate market identities:",
    len(separate_markets)
)

print(
    "Remaining data review records:",
    len(remaining_review)
)

print(
    "Verified price units:",
    int(daily["unit_verified"].sum())
)

print(
    "Training eligible records:",
    int(daily["training_eligible"].sum())
)

print("Original prices modified: 0")

print("Records deleted: 0")

print("\nFinalized staging dataset saved to:")

print(OUTPUT_PATH.resolve())

print("\nAudit reports saved to:")

print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("DAILY MANDI DATA PREPARATION COMPLETED")
print("=" * 75)
