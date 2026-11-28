import pandas as pd
import numpy as np
from pathlib import Path

DATASET_DIR = Path("ml/datasets")

SOURCE = DATASET_DIR / "Soil data.csv"

YIELD_SOURCE = (
    DATASET_DIR /
    "karnataka_yield_advanced_cleaned.csv"
)

OUTPUT = (
    DATASET_DIR /
    "karnataka_soil_cleaned.csv"
)

PROFILE_OUTPUT = (
    DATASET_DIR /
    "karnataka_district_soil_profiles.csv"
)

df = pd.read_csv(SOURCE)
yield_df = pd.read_csv(YIELD_SOURCE)

print("=" * 70)
print("KARNATAKA SOIL DATASET PREPARATION")
print("=" * 70)

print("\nOriginal soil records:", len(df))

# 1. Standardize column names
df.columns = df.columns.str.strip().str.lower()

df = df.rename(columns={
    "district": "district_name",
    "nitrogen value": "nitrogen",
    "phosphorous value": "phosphorus",
    "potassium value": "potassium",
    "ph": "ph"
})

# 2. Preserve original district names
df["original_district_name"] = df["district_name"]

df["district_name"] = (
    df["district_name"]
    .str.strip()
    .str.lower()
)

# 3. Standardize district aliases
district_mapping = {
    "bagalakote": "bagalkot",
    "bagalkote": "bagalkot",
    "ramangara": "ramanagara",
    "bengaluru south": "ramanagara",
    "vijayanagar": "vijayanagara",
    "chikkaballapura": "chikkaballapur",
    "bangalore rural": "bengaluru rural",
    "bangalore urban": "bengaluru urban",
    "bellary": "ballari",
    "belgaum": "belagavi",
    "gulbarga": "kalaburagi",
    "mysore": "mysuru",
    "shimoga": "shivamogga",
    "tumkur": "tumakuru",
    "bijapur": "vijayapura"
}

df["district_name"] = (
    df["district_name"]
    .replace(district_mapping)
)

# 4. Get verified Karnataka district names
district_lookup = {
    name.lower(): name
    for name in yield_df["district_name"].unique()
}

# 5. Extract Karnataka records
karnataka_df = df[
    df["district_name"].isin(district_lookup)
].copy()

print(
    "Non-matching district records:",
    len(df) - len(karnataka_df)
)

karnataka_df["district_name"] = (
    karnataka_df["district_name"]
    .map(district_lookup)
)

print("Karnataka soil records:", len(karnataka_df))

# 6. Validate numerical measurements
soil_columns = [
    "nitrogen",
    "phosphorus",
    "potassium",
    "ph"
]

for column in soil_columns:
    karnataka_df[column] = pd.to_numeric(
        karnataka_df[column],
        errors="coerce"
    )

invalid = (
    ~np.isfinite(
        karnataka_df[soil_columns]
    ).all(axis=1)
    | (karnataka_df["nitrogen"] < 0)
    | (karnataka_df["phosphorus"] < 0)
    | (karnataka_df["potassium"] < 0)
    | ~karnataka_df["ph"].between(0, 14)
)

print("Invalid soil records:", invalid.sum())

karnataka_df = karnataka_df.loc[
    ~invalid
].copy()

# 7. Check duplicate records
duplicates = karnataka_df.duplicated(
    subset=["district_name"] + soil_columns
)

print("Duplicate soil records:", duplicates.sum())

karnataka_df = karnataka_df.loc[
    ~duplicates
].copy()

# 8. Add data quality information
karnataka_df["nutrient_unit"] = "Unverified"
karnataka_df["sampling_date"] = "Unknown"
karnataka_df["source_verified"] = False

# 9. Check district coverage
expected_districts = set(
    yield_df["district_name"].unique()
)

available_districts = set(
    karnataka_df["district_name"].unique()
)

missing_districts = sorted(
    expected_districts - available_districts
)

print("\nDISTRICT COVERAGE")

print("Expected districts:", len(expected_districts))
print("Available districts:", len(available_districts))
print("Missing districts:", missing_districts)

print("\nSOIL RECORDS PER DISTRICT")

print(
    karnataka_df["district_name"]
    .value_counts()
    .to_string()
)

# 10. Generate district soil profiles
profiles = karnataka_df.groupby(
    "district_name"
).agg(
    sample_count=("ph", "size"),

    nitrogen_median=("nitrogen", "median"),
    nitrogen_min=("nitrogen", "min"),
    nitrogen_max=("nitrogen", "max"),

    phosphorus_median=("phosphorus", "median"),
    phosphorus_min=("phosphorus", "min"),
    phosphorus_max=("phosphorus", "max"),

    potassium_median=("potassium", "median"),
    potassium_min=("potassium", "min"),
    potassium_max=("potassium", "max"),

    ph_median=("ph", "median"),
    ph_min=("ph", "min"),
    ph_max=("ph", "max")

).reset_index()

# 11. Mark profiles as unverified references
profiles["nutrient_unit"] = "Unverified"
profiles["sampling_date"] = "Unknown"
profiles["profile_status"] = "Unverified reference"

profiles = profiles.round(4)

# 12. Save cleaned soil records
karnataka_df.to_csv(
    OUTPUT,
    index=False
)

# 13. Save district soil profiles
profiles.to_csv(
    PROFILE_OUTPUT,
    index=False
)

print("\nDISTRICT SOIL PROFILES")

print(
    profiles[
        [
            "district_name",
            "sample_count",
            "nitrogen_median",
            "phosphorus_median",
            "potassium_median",
            "ph_median"
        ]
    ].to_string(index=False)
)

print("\nFINAL SUMMARY")

print("Original records:", len(df))
print("Cleaned Karnataka records:", len(karnataka_df))
print("District soil profiles:", len(profiles))

print(
    "Minimum samples per district:",
    profiles["sample_count"].min()
)

print(
    "Maximum samples per district:",
    profiles["sample_count"].max()
)

print("\nCleaned soil dataset:", OUTPUT)
print("District soil profiles:", PROFILE_OUTPUT)

print("\nWARNING:")
print("Nutrient measurement units are unverified.")
print("Soil sampling dates are unavailable.")
print("Profiles are not verified farm-level soil tests.")

print("\n" + "=" * 70)
print("KARNATAKA SOIL PREPARATION COMPLETED")
print("=" * 70)