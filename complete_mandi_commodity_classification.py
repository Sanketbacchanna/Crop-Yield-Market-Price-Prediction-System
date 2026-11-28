
from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

AUDIT_DIR = (
    PROJECT_ROOT / "ml" / "market_price_audit"
)

SOURCE_PATH = (
    AUDIT_DIR / "mandi_commodity_unit_registry.csv"
)

OUTPUT_PATH = (
    AUDIT_DIR / "mandi_commodity_registry_final.csv"
)


# =============================================
# ADDITIONAL COMMODITY CLASSIFICATIONS
# =============================================

CATEGORY_GROUPS = {

    "Cereal": [
        "Bajra (Pearl Millet/Cumbu)",
        "Foxtail Millet (Navane)",
        "Same/Savi",
        "Sajje",
        "Barley (Jau)",
        "T.V. Cumbu",
        "Hybrid Cumbu",
        "Millets"
    ],

    "Pulse": [
        "Kulthi (Horse Gram)",
        "Cowpea (Lobia/Karamani)",
        "Alasande Gram",
        "Mataki",
        "Red Gram",
        "Field Pea",
        "Other Pulses",
        "Lentil (Masur)(Whole)",
        "Lak (Teora)",
        "Chennangi (Whole)",
        "Peas (Dry)",
        "Big Gram"
    ],

    "Oilseed": [
        "Safflower",
        "Sesamum (Sesame,Gingelly,Til)",
        "Linseed",
        "Gurellu",
        "Niger Seed (Ramtil)",
        "Toria"
    ],

    "Vegetable": [
        "Knool Khol",
        "Bitter gourd",
        "Thondekai",
        "Seemebadnekai",
        "Bottle gourd",
        "Drumstick",
        "Chilly Capsicum",
        "Snakeguard",
        "Suvarna Gadde",
        "Chapparad Avare",
        "Green Peas",
        "Bunch Beans",
        "Green Avare (W)",
        "Alsandikai",
        "Coriander (Leaves)",
        "White Pumpkin",
        "Peas Wet",
        "Thogrikai",
        "Cowpea (Veg)",
        "Leafy Vegetable",
        "Duster Beans",
        "Methi (Leaves)",
        "Ladies Finger",
        "Maragensu",
        "Long Melon (Kakri)",
        "Little gourd (Kundru)",
        "Onion Green",
        "Pumpkin",
        "Cluster beans",
        "Peas cod",
        "Spinach",
        "Yam (Ratalu)",
        "Papaya (Raw)"
    ],

    "Fruit": [
        "Banana - Green",
        "Tamarind Fruit",
        "Lime",
        "Mousambi (Sweet Lime)",
        "Chikoos (Sapota)",
        "Karbuja (Musk Melon)",
        "Mango (Raw-Ripe)",
        "Borehannu",
        "Jack Fruit",
        "Seetapal",
        "Marasebu",
        "Lemon",
        "Kinnow",
        "Chakotha",
        "Pear (Marasebu)"
    ],

    "Spice": [
        "Dry Chillies",
        "Corriander seed",
        "Ginger (Dry)",
        "Methi Seeds",
        "Cummin Seed (Jeera)",
        "Suva (Dill Seed)",
        "Soanf",
        "Cardamoms"
    ],

    "Plantation crop": [
        "Cashewnuts",
        "Betal Leaves"
    ],

    "Processed agricultural product": [
        "Green Gram Dal (Moong Dal)",
        "Arhar Dal (Tur Dal)",
        "Avare Dal",
        "Black Gram Dal (Urd Dal)",
        "Bengal Gram Dal (Chana Dal)",
        "Chennangi Dal",
        "Moath Dal (Code 258)",
        "Moath Dal (Code 95)",
        "Dry Grapes",
        "Soji",
        "Dal (Avare)",
        "Sugar",
        "Gingelly Oil",
        "Wheat Atta",
        "Maida Atta",
        "Masur Dal",
        "Beaten Rice",
        "Sabu Dan",
        "Lint"
    ],

    "Seed product": [
        "Ground Nut Seed",
        "Tamarind Seed",
        "Cotton Seed",
        "Coconut Seed"
    ],

    "Tree and forest product": [
        "Soapnut (Antawala/Retha)",
        "Neem Seed",
        "Honge seed",
        "Antawala",
        "Hippe Seed",
        "Cane",
        "Mahua",
        "Mahua Seed (Hippe seed)"
    ],

    "Livestock": [
        "She Goat",
        "Ram"
    ],

    "Animal product": [
        "Skin And Hide",
        "Butter"
    ],

    "Fishery product": [
        "Fish"
    ],

    "Flower": [
        "Rose (Loose))",
        "Kakada",
        "Kankambra",
        "Astera",
        "Tube Flower"
    ],

    "Medicinal crop": [
        "Isabgul (Psyllium)"
    ],

    "Requires manual review": [
        "Guar",
        "Season Leaves",
        "Bullar",
        "Haralekai"
    ]

}


# =============================================
# LOAD EXISTING REGISTRY
# =============================================

registry = pd.read_csv(SOURCE_PATH)

original_count = len(registry)

original_records = int(
    registry["total_records"].sum()
)

original_ids = set(
    registry["commodity_id"]
)

registry["previous_category"] = (
    registry["commodity_category"]
)

registry["classification_verified"] = False


print("=" * 75)
print("COMPLETE MANDI COMMODITY CLASSIFICATION")
print("=" * 75)

print("\nOriginal commodity identities:", original_count)

print(
    "Historical records:",
    f"{original_records:,}"
)


# =============================================
# BUILD CLASSIFICATION LOOKUP
# =============================================

def normalize(value):

    return str(value).strip().casefold()


category_lookup = {}

for category, names in CATEGORY_GROUPS.items():

    for name in names:

        key = normalize(name)

        if key in category_lookup:

            raise ValueError(
                f"Duplicate classification: {name}"
            )

        category_lookup[key] = category


# =============================================
# APPLY ADDITIONAL CLASSIFICATIONS
# =============================================

updates = 0

for index, row in registry.iterrows():

    if row["commodity_category"] != "Needs classification":

        continue

    key = normalize(row["display_name"])

    category = category_lookup.get(key)

    if category is None:

        category = "Requires manual review"

    registry.at[
        index, "commodity_category"
    ] = category

    if category != "Requires manual review":

        updates += 1


# =============================================
# CLASSIFICATION STATUS
# =============================================

registry["classification_status"] = (
    "Provisionally classified"
)

review_mask = registry[
    "commodity_category"
].isin([
    "Needs classification",
    "Requires manual review"
])

registry.loc[
    review_mask,
    "classification_status"
] = "Manual classification required"


# =============================================
# DEFINE PROJECT FORECASTING SCOPE
# =============================================

crop_categories = {

    "Cereal",
    "Pulse",
    "Oilseed",
    "Vegetable",
    "Fruit",
    "Spice",
    "Plantation crop",
    "Commercial crop",
    "Flower",
    "Medicinal crop"

}

processed_categories = {

    "Processed agricultural product",
    "Seed product"

}

non_crop_categories = {

    "Livestock",
    "Animal product",
    "Fishery product",
    "Forest product",
    "Tree and forest product"

}


def determine_scope(category):

    if category in crop_categories:

        return "Primary crop"

    if category in processed_categories:

        return "Agricultural product"

    if category in non_crop_categories:

        return "Outside primary crop scope"

    return "Manual review required"


registry["forecast_scope"] = (

    registry["commodity_category"]

    .apply(determine_scope)

)


# =============================================
# FORECASTING AND PROFITABILITY STATUS
# =============================================

registry["forecast_status"] = (
    "Pending unit and data verification"
)

registry.loc[

    registry["forecast_scope"].eq(
        "Outside primary crop scope"
    ),

    "forecast_status"

] = "Outside primary crop forecasting scope"

registry.loc[

    review_mask,

    "forecast_status"

] = "Commodity classification review required"


# Preserve unresolved commodity code conflicts.

conflict_mask = registry[
    "standard_commodity"
].eq("Moath Dal")

registry.loc[

    conflict_mask,

    "forecast_status"

] = "Commodity code verification required"


# No verified units or approved models yet.

registry["training_eligible"] = False

registry["profitability_eligible"] = False


# =============================================
# VALIDATE RECORD PRESERVATION
# =============================================

if len(registry) != original_count:

    raise ValueError(
        "Commodity identity count changed."
    )

if registry["commodity_id"].duplicated().any():

    raise ValueError(
        "Duplicate commodity identities found."
    )

if set(registry["commodity_id"]) != original_ids:

    raise ValueError(
        "Commodity identities changed."
    )

if int(registry["total_records"].sum()) != original_records:

    raise ValueError(
        "Historical record count changed."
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
print("FINAL COMMODITY CATEGORY SUMMARY")
print("=" * 75)

print(
    category_summary.to_string(index=False)
)


# =============================================
# FORECAST SCOPE SUMMARY
# =============================================

scope_summary = (

    registry.groupby("forecast_scope")

    .agg(

        commodity_identities=(
            "commodity_id", "nunique"
        ),

        total_records=(
            "total_records", "sum"
        )

    )

    .reset_index()

)

print("\n" + "=" * 75)
print("FORECASTING SCOPE SUMMARY")
print("=" * 75)

print(
    scope_summary.to_string(index=False)
)


# =============================================
# PREPARE REVIEW REPORTS
# =============================================

manual_review = registry[
    review_mask
].copy()

primary_crops = registry[

    registry["forecast_scope"].eq(
        "Primary crop"
    )

].copy()

processed_products = registry[

    registry["forecast_scope"].eq(
        "Agricultural product"
    )

].copy()

non_crop_products = registry[

    registry["forecast_scope"].eq(
        "Outside primary crop scope"
    )

].copy()


print("\n" + "=" * 75)
print("COMMODITIES REQUIRING MANUAL REVIEW")
print("=" * 75)

print(

    manual_review[
        [
            "commodity_id",
            "display_name",
            "total_records"
        ]
    ].to_string(index=False)

)


# =============================================
# SAVE REPORTS
# =============================================

registry.to_csv(
    OUTPUT_PATH,
    index=False
)

reports = {

    "final_commodity_category_summary.csv":
        category_summary,

    "commodity_forecast_scope_summary.csv":
        scope_summary,

    "primary_crop_commodities.csv":
        primary_crops,

    "processed_agricultural_commodities.csv":
        processed_products,

    "excluded_non_crop_commodities.csv":
        non_crop_products,

    "commodity_manual_review.csv":
        manual_review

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
print("FINAL COMMODITY CLASSIFICATION SUMMARY")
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
    "Additional classifications:",
    updates
)

print(
    "Provisionally classified commodities:",
    int((~review_mask).sum())
)

print(
    "Manual review commodities:",
    len(manual_review)
)

print(
    "Primary crop identities:",
    len(primary_crops)
)

print(
    "Agricultural product identities:",
    len(processed_products)
)

print(
    "Outside primary crop scope:",
    len(non_crop_products)
)

print(
    "Unresolved commodity code conflicts:",
    int(conflict_mask.sum())
)

print(
    "Verified classifications:",
    int(registry["classification_verified"].sum())
)

print(
    "Verified price units:",
    int(registry["unit_verified"].sum())
)

print(
    "Training eligible commodities:",
    int(registry["training_eligible"].sum())
)

print(
    "Profitability eligible commodities:",
    int(registry["profitability_eligible"].sum())
)

print("Historical records deleted: 0")

print("Commodity identities deleted: 0")

print("\nFinal registry saved to:")
print(OUTPUT_PATH.resolve())

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("COMMODITY CLASSIFICATION COMPLETED")
print("=" * 75)
