import pandas as pd
import numpy as np
from pathlib import Path

SOURCE = Path("ml/datasets/Crop_Yield.csv")
OUTPUT = Path("ml/datasets/Crop_Yield_Corrected.csv")

columns = [
    "state",
    "district",
    "crop",
    "crop_year",
    "season",
    "area",
    "area_unit",
    "production",
    "production_unit",
    "yield"
]

print("=" * 70)
print("CROP YIELD DATASET CORRECTION")
print("=" * 70)

# Read original CSV without treating first row as header
df = pd.read_csv(
    SOURCE,
    header=None,
    names=columns
)

print("\nOriginal records:", len(df))

# Clean text columns
text_columns = [
    "state",
    "district",
    "crop",
    "crop_year",
    "season",
    "area_unit",
    "production_unit"
]

for column in text_columns:
    df[column] = df[column].str.strip()

# Convert numeric columns
for column in ["area", "production", "yield"]:
    df[column] = pd.to_numeric(
        df[column],
        errors="coerce"
    )

# Check data quality
print("\nMissing values:")
print(df.isnull().sum())

print("\nInvalid area:", (df["area"] <= 0).sum())

print(
    "Negative production:",
    (df["production"] < 0).sum()
)

print("Duplicate records:", df.duplicated().sum())

# Remove invalid records
df = df.dropna(subset=columns)

df = df[
    (df["area"] > 0) &
    (df["production"] >= 0) &
    (df["yield"] >= 0)
].copy()

df = df.drop_duplicates()

# Validate existing yield calculation
df["calculated_yield"] = (
    df["production"] / df["area"]
)

df["yield_difference"] = abs(
    df["yield"] - df["calculated_yield"]
)

df["yield_valid"] = np.isclose(
    df["yield"],
    df["calculated_yield"],
    rtol=0.001,
    atol=0.0001
)

print("\nYIELD VALIDATION")

print("Valid records:", df["yield_valid"].sum())

print(
    "Mismatched records:",
    (~df["yield_valid"]).sum()
)

print(
    "Validation percentage:",
    round(df["yield_valid"].mean() * 100, 2),
    "%"
)

# Display mismatched records for investigation
print("\nMismatched record samples:")

print(
    df.loc[
        ~df["yield_valid"],
        [
            "crop",
            "district",
            "area",
            "production",
            "production_unit",
            "yield",
            "calculated_yield"
        ]
    ].head(10).to_string(index=False)
)

# Production unit statistics
print("\nPRODUCTION UNIT STATISTICS")

print(
    df.groupby("production_unit")["yield"]
    .agg(["count", "min", "mean", "max"])
    .to_string()
)

# Save corrected dataset for further inspection
df.to_csv(OUTPUT, index=False)

print("\nCorrected records:", len(df))
print("Districts:", df["district"].nunique())
print("Crops:", df["crop"].nunique())

print("\nFirst 5 corrected records:")
print(df.head().to_string(index=False))

print("\nSaved dataset:", OUTPUT)

print("\n" + "=" * 70)
print("DATASET CORRECTION COMPLETED")
print("=" * 70)