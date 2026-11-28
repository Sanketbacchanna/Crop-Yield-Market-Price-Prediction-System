import pandas as pd
import numpy as np
from pathlib import Path

SOURCE = Path(
    "ml/datasets/karnataka_crop_yield_1997_2023.csv"
)

df = pd.read_csv(SOURCE)

print("=" * 70)
print("ADVANCED CROP YIELD PREPROCESSING AUDIT")
print("=" * 70)

# 1. Standardize column names
df.columns = (
    df.columns.str.strip()
    .str.lower()
    .str.replace(" ", "_")
)

print("\n1. DATASET INFORMATION")
print("Records:", len(df))
print("Columns:", df.columns.tolist())

# 2. Missing values
print("\n2. MISSING VALUES")
print(df.isnull().sum().to_string())

# 3. District names
print("\n3. DISTRICT NAMES")

for district in sorted(
    df["district_name"].dropna().unique()
):
    print(district)

# 4. Crop names
print("\n4. CROP NAMES")

for crop in sorted(
    df["crop_name"].dropna().unique()
):
    print(crop)

# 5. Seasons
print("\n5. SEASON DISTRIBUTION")
print(df["season"].value_counts(dropna=False))

# 6. Measurement units
print("\n6. MEASUREMENT UNITS")

for column in [
    "area_unit",
    "production_unit",
    "yield_unit"
]:
    if column in df.columns:
        print(f"\n{column}:")
        print(df[column].value_counts(dropna=False))

# 7. Convert numeric columns
for column in ["area", "production", "yield"]:
    df[column] = pd.to_numeric(
        df[column],
        errors="coerce"
    )

# 8. Agricultural year
df["year_start"] = pd.to_numeric(
    df["year"].astype(str).str.extract(
        r"^(\d{4})"
    )[0],
    errors="coerce"
)

print("\n7. AGRICULTURAL YEARS")
print("Starting year:", df["year_start"].min())
print("Ending year:", df["year_start"].max())
print("Invalid years:", df["year_start"].isna().sum())

# 9. Invalid numerical values
print("\n8. NUMERICAL VALIDATION")
print("Invalid area:", (df["area"] <= 0).sum())
print("Negative production:", (df["production"] < 0).sum())
print("Negative yield:", (df["yield"] < 0).sum())
print("Zero yield:", (df["yield"] == 0).sum())

# 10. Check duplicate agricultural records
key_columns = [
    "district_name",
    "crop_name",
    "year",
    "season"
]

duplicates = df.duplicated(
    subset=key_columns,
    keep=False
)

print("\n9. DUPLICATE AGRICULTURAL KEYS")
print("Records sharing the same key:", duplicates.sum())

print(
    df.loc[duplicates, key_columns]
    .head(10)
    .to_string(index=False)
)

# 11. Crop-wise yield statistics
print("\n10. CROP-WISE YIELD STATISTICS")

crop_stats = df.groupby(
    ["crop_name", "yield_unit"],
    dropna=False
)["yield"].agg(
    ["count", "min", "median", "mean", "max"]
)

print(crop_stats.round(4).to_string())

# 12. Weather integration coverage
weather_period = df[
    df["year_start"].between(2015, 2022)
]

print("\n11. POTENTIAL WEATHER INTEGRATION")
print("Records:", len(weather_period))
print("Districts:", weather_period["district_name"].nunique())
print("Crops:", weather_period["crop_name"].nunique())

# 13. Missing production samples
print("\n12. MISSING PRODUCTION SAMPLES")

print(
    df.loc[
        df["production"].isna(),
        [
            "district_name",
            "crop_name",
            "year",
            "area",
            "production",
            "yield"
        ]
    ].head(10).to_string(index=False)
)

print("\n" + "=" * 70)
print("PREPROCESSING AUDIT COMPLETED")
print("=" * 70)