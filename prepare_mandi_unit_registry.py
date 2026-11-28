
from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

AUDIT_DIR = (
    PROJECT_ROOT / "ml" / "market_price_audit"
)

SOURCE_PATH = (
    AUDIT_DIR / "normalized_commodity_coverage.csv"
)


# =============================================
# PROVISIONAL COMMODITY CLASSIFICATION
# =============================================

CATEGORY_GROUPS = {

    "Cereal": {
        "Rice",
        "Paddy (Common)",
        "Maize",
        "Wheat",
        "Jowar",
        "Ragi",
        "Bajra",
        "Barley",
    },

    "Pulse": {
        "Bengal Gram",
        "Black Gram",
        "Green Gram",
        "Tur (Red Gram)",
        "Horse Gram",
        "Masoor",
        "Cowpea",
    },

    "Oilseed": {
        "Groundnut",
        "Sunflower",
        "Soybean",
        "Soyabean",
        "Sesamum",
        "Mustard",
        "Castor Seed",
    },

    "Vegetable": {
        "Tomato",
        "Onion",
        "Potato",
        "Brinjal",
        "Beans",
        "Cabbage",
        "Carrot",
        "Beetroot",
        "Cucumber",
        "Ridge Gourd",
        "Radish",
        "Lady's Finger",
        "Ashgourd",
        "Cauliflower",
        "Capsicum",
        "Green Chilli",
        "Sweet Potato",
        "Sweet Pumpkin",
        "Elephant Yam (Suran)",
    },

    "Fruit": {
        "Banana",
        "Mango",
        "Papaya",
        "Pineapple",
        "Apple",
        "Grapes",
        "Orange",
        "Water Melon",
        "Pomegranate",
        "Guava",
    },

    "Plantation crop": {
        "Arecanut",
        "Coconut",
        "Tender Coconut",
        "Coffee",
        "Tea",
        "Cashewnut",
    },

    "Spice": {
        "Black pepper",
        "Ginger (Green)",
        "Turmeric",
        "Chili Red",
        "Cardamom",
        "Garlic",
        "Coriander",
    },

    "Commercial crop": {
        "Cotton",
        "Sugarcane",
        "Tobacco",
        "Jute",
    },

    "Processed agricultural product": {
        "Jaggery",
        "Copra",
    },

    "Livestock": {
        "Cow",
        "Ox",
        "Sheep",
        "Goat",
        "She Buffalo",
        "He Buffalo",
        "Buffalo",
        "Calf",
        "Bull",
        "Bullock",
    },

    "Forest product": {
        "Wood",
        "Firewood",
        "Bamboo",
        "Timber",
    },

    "Flower": {
        "Marigold (Calcutta)",
        "Chrysanthemum (Loose)",
        "Rose",
        "Jasmine",
    },

}


# =============================================
# CLASSIFICATION FUNCTION
# =============================================

def classify_commodity(name):

    normalized = str(name).strip().casefold()

    for category, names in CATEGORY_GROUPS.items():

        normalized_names = {
            value.casefold()
            for value in names
        }

        if normalized in normalized_names:
            return category

    return "Needs classification"


print("=" * 75)
print("KARNATAKA MANDI COMMODITY UNIT REGISTRY")
print("=" * 75)


# =============================================
# LOAD NORMALIZED COMMODITIES
# =============================================

source = pd.read_csv(SOURCE_PATH)

print(
    "\nCommodity identities:",
    len(source)
)

print(
    "Historical records:",
    f"{source['total_records'].sum():,}"
)


# =============================================
# PREPARE REGISTRY
# =============================================

registry = source.copy()

registry["commodity_category"] = (
    registry["display_name"]
    .apply(classify_commodity)
)

# Do not assume units without source evidence.

registry["price_currency"] = "Unverified"

registry["original_price_unit"] = "Unknown"

registry["standard_price_unit"] = "Unknown"

registry["unit_conversion_factor"] = pd.NA

registry["unit_verified"] = False

registry["unit_source_reference"] = ""

registry["unit_valid_from"] = ""

registry["unit_valid_to"] = ""

registry["forecast_status"] = (
    "Pending unit and data verification"
)

registry["profitability_eligible"] = False


# =============================================
# IDENTIFY NON-CROP COMMODITIES
# =============================================

non_crop_categories = [
    "Livestock",
    "Forest product"
]

non_crop_mask = registry[
    "commodity_category"
].isin(non_crop_categories)

registry.loc[
    non_crop_mask,
    "forecast_status"
] = "Outside crop forecasting scope"


# =============================================
# UNRESOLVED COMMODITY CODES
# =============================================

conflict_mask = (
    registry["standard_commodity"]
    == "Moath Dal"
)

registry.loc[
    conflict_mask,
    "forecast_status"
] = "Commodity code verification required"


# =============================================
# UNCLASSIFIED COMMODITIES
# =============================================

unclassified_mask = (
    registry["commodity_category"]
    == "Needs classification"
)

registry.loc[
    unclassified_mask & ~conflict_mask,
    "forecast_status"
] = "Commodity classification required"


# =============================================
# VALIDATE REGISTRY
# =============================================

if registry["commodity_id"].duplicated().any():

    raise ValueError(
        "Duplicate commodity identities found."
    )

if (
    registry["total_records"].sum()
    != source["total_records"].sum()
):

    raise ValueError(
        "Historical record counts do not match."
    )


# =============================================
# CATEGORY SUMMARY
# =============================================

category_summary = (

    registry.groupby("commodity_category")

    .agg(

        commodity_identities=(
            "commodity_id", "nunique"
        ),

        total_records=(
            "total_records", "sum"
        )

    )

    .reset_index()

    .sort_values(
        "total_records",
        ascending=False
    )

)

print("\n" + "=" * 75)
print("COMMODITY CATEGORY SUMMARY")
print("=" * 75)

print(
    category_summary.to_string(index=False)
)


# =============================================
# COMMODITIES REQUIRING CLASSIFICATION
# =============================================

unclassified = registry[
    unclassified_mask
].copy()

print("\n" + "=" * 75)
print("COMMODITIES REQUIRING CLASSIFICATION")
print("=" * 75)

print(

    unclassified[
        [
            "commodity_id",
            "display_name",
            "total_records"
        ]
    ].to_string(index=False)

)


# =============================================
# NON-CROP COMMODITIES
# =============================================

non_crop = registry[
    non_crop_mask
].copy()

print("\n" + "=" * 75)
print("NON-CROP COMMODITIES")
print("=" * 75)

print(

    non_crop[
        [
            "display_name",
            "commodity_category",
            "total_records"
        ]
    ].to_string(index=False)

)


# =============================================
# SAVE REPORTS
# =============================================

reports = {

    "mandi_commodity_unit_registry.csv":
        registry,

    "commodity_category_summary.csv":
        category_summary,

    "unclassified_commodities.csv":
        unclassified,

    "non_crop_commodities.csv":
        non_crop,

    "commodities_requiring_unit_verification.csv":
        registry[~registry["unit_verified"]]

}

for filename, dataframe in reports.items():

    dataframe.to_csv(
        AUDIT_DIR / filename,
        index=False
    )


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL COMMODITY UNIT REGISTRY SUMMARY")
print("=" * 75)

print(
    "Total commodity identities:",
    len(registry)
)

print(
    "Historical records preserved:",
    f"{registry['total_records'].sum():,}"
)

print(
    "Provisionally classified commodities:",
    int((~unclassified_mask).sum())
)

print(
    "Unclassified commodities:",
    len(unclassified)
)

print(
    "Non-crop commodity identities:",
    len(non_crop)
)

print(
    "Non-crop historical records:",
    f"{non_crop['total_records'].sum():,}"
)

print(
    "Verified price units:",
    int(registry["unit_verified"].sum())
)

print(
    "Profitability eligible commodities:",
    int(registry["profitability_eligible"].sum())
)

print("Records deleted: 0")

print(
    "Reports generated:",
    len(reports)
)

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("COMMODITY UNIT REGISTRY COMPLETED")
print("=" * 75)
