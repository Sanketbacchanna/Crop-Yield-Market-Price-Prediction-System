import pandas as pd
from pathlib import Path

SOURCE = Path("ml/datasets/Soil data.csv")

if not SOURCE.exists():
    print("Soil dataset not found:", SOURCE)
    raise SystemExit(1)

df = pd.read_csv(SOURCE)

print("=" * 70)
print("SOIL DATASET AUDIT")
print("=" * 70)

# 1. Dataset information
print("\n1. DATASET INFORMATION")

print("Total records:", len(df))
print("Total columns:", len(df.columns))
print("Columns:", df.columns.tolist())

# 2. Sample records
print("\n2. FIRST 10 RECORDS")

print(df.head(10).to_string(index=False))

# 3. Column data types
print("\n3. COLUMN DATA TYPES")

print(df.dtypes.to_string())

# 4. Missing values
print("\n4. MISSING VALUES")

print(df.isna().sum().to_string())

# 5. Duplicate records
print("\n5. DUPLICATE RECORDS")

print("Duplicate rows:", df.duplicated().sum())

# 6. Numerical statistics
print("\n6. NUMERICAL STATISTICS")

numeric_df = df.select_dtypes(include="number")

if not numeric_df.empty:
    print(
        numeric_df.describe()
        .round(3)
        .to_string()
    )

# 7. Unique values
print("\n7. UNIQUE VALUES PER COLUMN")

print(df.nunique().to_string())

# 8. Categorical columns
print("\n8. CATEGORICAL INFORMATION")

categorical_df = df.select_dtypes(
    exclude="number"
)

for column in categorical_df.columns:

    print("\nColumn:", column)

    print(
        df[column]
        .value_counts(dropna=False)
        .head(100)
        .to_string()
    )

# 9. Identify soil-related features
print("\n9. SOIL FEATURES")

soil_keywords = [
    "nitrogen",
    "phosphorus",
    "potassium",
    "ph",
    "moisture",
    "organic",
    "carbon",
    "soil",
    "conductivity",
    "salinity",
    "sulphur",
    "sulfur",
    "zinc",
    "boron",
    "calcium",
    "magnesium"
]

for column in df.columns:

    name = column.strip().lower()

    if (
        name in ["n", "p", "k", "ec", "oc"]
        or any(
            keyword in name
            for keyword in soil_keywords
        )
    ):

        print("\nFeature:", column)

        values = pd.to_numeric(
            df[column],
            errors="coerce"
        )

        if values.notna().any():

            print("Valid numeric records:",
                  values.notna().sum())

            print("Minimum:", values.min())
            print("Maximum:", values.max())
            print("Average:", round(values.mean(), 3))
            print("Negative values:", (values < 0).sum())

        else:
            print(
                df[column]
                .value_counts(dropna=False)
                .head(30)
                .to_string()
            )

# 10. Location coverage
print("\n10. LOCATION COVERAGE")

location_keywords = [
    "district",
    "state",
    "taluk",
    "village",
    "location",
    "latitude",
    "longitude"
]

location_columns = [
    column
    for column in df.columns
    if any(
        keyword in column.lower()
        for keyword in location_keywords
    )
]

if location_columns:

    for column in location_columns:

        print("\nColumn:", column)
        print("Unique values:", df[column].nunique())

        print(
            df[column]
            .value_counts(dropna=False)
            .head(50)
            .to_string()
        )

else:
    print("No geographical location columns found.")

# 11. Crop information
print("\n11. CROP INFORMATION")

for column in df.columns:

    if (
        "crop" in column.lower()
        or column.lower() == "label"
    ):

        print("\nColumn:", column)
        print("Unique crops:", df[column].nunique())

        print(
            df[column]
            .value_counts(dropna=False)
            .to_string()
        )

# 12. File information
print("\n12. FILE INFORMATION")

print(
    "File size:",
    round(SOURCE.stat().st_size / 1024, 2),
    "KB"
)

print("\n" + "=" * 70)
print("SOIL DATASET AUDIT COMPLETED")
print("=" * 70)