
from pathlib import Path

import pandas as pd


DATASET_PATH = Path(
    "karnataka_historical_mandi_prices.csv"
)

print("=" * 70)
print("KARNATAKA HISTORICAL MANDI DATASET AUDIT")
print("=" * 70)

if not DATASET_PATH.exists():
    raise FileNotFoundError(
        f"Dataset not found: {DATASET_PATH}"
    )

file_size = DATASET_PATH.stat().st_size / (1024 ** 2)

print("\nDATASET INFORMATION")
print("-" * 70)

print("File:", DATASET_PATH.resolve())
print(f"File size: {file_size:.2f} MB")

df = pd.read_csv(
    DATASET_PATH,
    nrows=10000,
    low_memory=False
)

print("\nDATASET COLUMNS")
print("-" * 70)

for index, column in enumerate(df.columns, start=1):
    print(f"{index}. {column}")

print("\nSAMPLE RECORDS")
print("-" * 70)

print(df.head(10).to_string(index=False))

print("\nDATA TYPES")
print("-" * 70)

print(df.dtypes.to_string())

print("\nMISSING VALUES IN SAMPLE")
print("-" * 70)

print(df.isnull().sum().to_string())

print("\nSAMPLE DUPLICATE RECORDS")
print("-" * 70)

print("Duplicate records:", df.duplicated().sum())

print("\nNUMERICAL COLUMN STATISTICS")
print("-" * 70)

numeric_columns = df.select_dtypes(include="number")

if not numeric_columns.empty:
    print(numeric_columns.describe().to_string())
else:
    print("No numerical columns detected.")

print("\nCATEGORICAL COLUMN SAMPLES")
print("-" * 70)

for column in df.select_dtypes(
    include=["object", "string", "category"]
).columns:

    print(f"\nColumn: {column}")
    print("Unique values in sample:", df[column].nunique())
    print("Examples:", df[column].dropna().unique()[:15])

print("\n" + "=" * 70)
print("INITIAL DATASET AUDIT COMPLETED")
print("=" * 70)
