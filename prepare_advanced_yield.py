import pandas as pd
import numpy as np
from pathlib import Path

DATASET_DIR = Path("ml/datasets")

SOURCE = DATASET_DIR / "karnataka_crop_yield_1997_2023.csv"

OUTPUT = DATASET_DIR / "karnataka_yield_advanced_cleaned.csv"

EXCLUDED = DATASET_DIR / "karnataka_yield_excluded_records.csv"

df = pd.read_csv(SOURCE)

print("=" * 70)
print("ADVANCED KARNATAKA YIELD DATASET PREPARATION")
print("=" * 70)

print("\nOriginal records:", len(df))

# 1. Standardize column names
df.columns = (
    df.columns.str.strip()
    .str.lower()
    .str.replace(" ", "_")
)

# 2. Clean text values
text_columns = [
    "district_name",
    "crop_name",
    "season",
    "area_unit",
    "production_unit",
    "yield_unit"
]

for column in text_columns:
    df[column] = df[column].str.strip()

# Preserve original crop and district names
df["original_crop_name"] = df["crop_name"]
df["original_district_name"] = df["district_name"]

# 3. Standardize district names
district_mapping = {
    "Bagalkote": "Bagalkot",
    "Bengaluru South": "Ramanagara",
    "Chikkaballapura": "Chikkaballapur"
}

df["district_name"] = df["district_name"].replace(
    district_mapping
)

# 4. Standardize crop names
crop_mapping = {
    "Arhar/Tur": "Tur",
    "Moong(Green Gram)": "Green Gram",
    "Cowpea(Lobia)": "Cowpea",
    "Horse-Gram": "Horse Gram",
    "Soyabean": "Soybean",
    "Rapeseed &Mustard": "Rapeseed and Mustard",
    "Cotton(Lint)": "Cotton"
}

df["crop_name"] = df["crop_name"].replace(
    crop_mapping
)

# 5. Extract agricultural year
df["year_start"] = pd.to_numeric(
    df["year"].astype(str).str.extract(
        r"^(\d{4})"
    )[0],
    errors="coerce"
)

# 6. Convert numerical columns
for column in ["area", "production", "yield"]:
    df[column] = pd.to_numeric(
        df[column],
        errors="coerce"
    )

# 7. Identify records requiring exclusion
df["exclusion_reason"] = ""

def mark_excluded(condition, reason):
    mask = condition & df["exclusion_reason"].eq("")
    df.loc[mask, "exclusion_reason"] = reason

mark_excluded(
    df["production"].isna(),
    "Missing production"
)

mark_excluded(
    df["area"].isna() | (df["area"] <= 0),
    "Invalid cultivated area"
)

mark_excluded(
    df["yield"].isna() | (df["yield"] < 0),
    "Invalid yield"
)

mark_excluded(
    df["production"] < 0,
    "Negative production"
)

mark_excluded(
    df["year_start"].isna(),
    "Invalid agricultural year"
)

mark_excluded(
    df["season"].eq("Total"),
    "Annual aggregate season"
)

mark_excluded(
    df["crop_name"].isin(["Coconut", "Cotton"]),
    "Production unit requires verification"
)

mark_excluded(
    df["crop_name"].isin(["Barley", "Masoor"]),
    "No positive yield observations"
)

# 8. Verify measurement units
mark_excluded(
    ~(
        df["area_unit"].eq("Hectare") &
        df["production_unit"].eq("Tonnes") &
        df["yield_unit"].eq("Tonnes/Hectare")
    ),
    "Unsupported measurement unit"
)

# 9. Calculate yield for validation
df["calculated_yield"] = (
    df["production"] / df["area"]
)

valid_formula = np.isclose(
    df["yield"],
    df["calculated_yield"],
    rtol=0.001,
    atol=0.001
)

mark_excluded(
    ~valid_formula,
    "Yield formula mismatch"
)

# 10. Separate excluded and retained records
excluded_df = df[
    df["exclusion_reason"].ne("")
].copy()

clean_df = df[
    df["exclusion_reason"].eq("")
].copy()

# 11. Prepare standardized columns
clean_df["year_start"] = (
    clean_df["year_start"].astype(int)
)

clean_df["area_hectares"] = clean_df["area"]

clean_df["production_tonnes"] = (
    clean_df["production"]
)

clean_df["yield_tonnes_per_hectare"] = (
    clean_df["yield"]
)

# Convert yield to tonnes per acre
clean_df["yield_tonnes_per_acre"] = (
    clean_df["yield_tonnes_per_hectare"]
    / 2.47105381
)

# 12. Save selected columns
output_columns = [
    "id",
    "district_code",
    "district_name",
    "original_district_name",
    "crop_code",
    "crop_name",
    "original_crop_name",
    "crop_type",
    "year",
    "year_start",
    "season",
    "area_hectares",
    "production_tonnes",
    "yield_tonnes_per_hectare",
    "yield_tonnes_per_acre"
]

clean_df = clean_df[output_columns]

clean_df.to_csv(OUTPUT, index=False)
excluded_df.to_csv(EXCLUDED, index=False)

# 13. Display preparation results
print("\nEXCLUDED RECORDS BY REASON")

print(
    excluded_df["exclusion_reason"]
    .value_counts()
    .to_string()
)

print("\nFINAL DATASET SUMMARY")

print("Original records:", len(df))
print("Retained records:", len(clean_df))
print("Excluded records:", len(excluded_df))

print(
    "Retention percentage:",
    round(len(clean_df) / len(df) * 100, 2),
    "%"
)

print("Districts:", clean_df["district_name"].nunique())
print("Crops:", clean_df["crop_name"].nunique())

print(
    "Year range:",
    clean_df["year_start"].min(),
    "to",
    clean_df["year_start"].max()
)

print("\nSEASON DISTRIBUTION")
print(clean_df["season"].value_counts())

print("\nRECORDS PER DISTRICT")

print(
    clean_df["district_name"]
    .value_counts()
    .to_string()
)

print("\nRECORDS PER CROP")

print(
    clean_df["crop_name"]
    .value_counts()
    .to_string()
)

print("\nVALID ZERO YIELD RECORDS")

print(
    (
        clean_df["yield_tonnes_per_hectare"] == 0
    ).sum()
)

# 14. Check weather integration coverage
weather_subset = clean_df[
    clean_df["year_start"].between(2015, 2022)
]

print("\nPOTENTIAL WEATHER INTEGRATION")

print("Records:", len(weather_subset))
print(
    "Districts:",
    weather_subset["district_name"].nunique()
)
print(
    "Crops:",
    weather_subset["crop_name"].nunique()
)

print("\nFIRST 5 CLEANED RECORDS")
print(clean_df.head().to_string(index=False))

print("\nCleaned dataset:", OUTPUT)
print("Excluded records:", EXCLUDED)

print("\n" + "=" * 70)
print("ADVANCED DATASET PREPARATION COMPLETED")
print("=" * 70)