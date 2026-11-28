import pandas as pd
from pathlib import Path

SOURCE = Path(
    "ml/datasets/karnataka_weather_2015_2026.csv"
)

if not SOURCE.exists():
    print("Weather dataset not found:", SOURCE)
    raise SystemExit(1)

df = pd.read_csv(SOURCE)

print("=" * 70)
print("KARNATAKA HISTORICAL WEATHER DATASET AUDIT")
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

print(df.isnull().sum().to_string())

# 5. Duplicate records
print("\n5. DUPLICATE RECORDS")

print("Duplicates:", df.duplicated().sum())

# 6. Numerical statistics
print("\n6. NUMERICAL STATISTICS")

numeric_df = df.select_dtypes(include="number")

if not numeric_df.empty:
    print(numeric_df.describe().round(3).to_string())

# 7. Identify location columns
print("\n7. LOCATION INFORMATION")

location_keywords = [
    "district",
    "location",
    "city",
    "state",
    "taluk"
]

for column in df.columns:

    if any(
        keyword in column.lower()
        for keyword in location_keywords
    ):

        print("\nColumn:", column)
        print("Unique values:", df[column].nunique())

        print(
            df[column]
            .value_counts(dropna=False)
            .head(100)
            .to_string()
        )

# 8. Date and year information
print("\n8. DATE AND YEAR INFORMATION")

for column in df.columns:

    name = column.lower()

    if "date" in name or name == "time":

        dates = pd.to_datetime(
            df[column],
            errors="coerce"
        )

        print("\nDate column:", column)
        print("Starting date:", dates.min())
        print("Ending date:", dates.max())
        print("Invalid dates:", dates.isna().sum())

        print("\nRecords per year:")

        print(
            dates.dt.year
            .value_counts()
            .sort_index()
            .to_string()
        )

    elif "year" in name or "month" in name:

        print("\nColumn:", column)

        print(
            df[column]
            .value_counts(dropna=False)
            .sort_index()
            .to_string()
        )

# 9. Weather-related columns
print("\n9. WEATHER FEATURES")

weather_keywords = [
    "rain",
    "precipitation",
    "temperature",
    "temp",
    "humidity",
    "wind",
    "solar",
    "pressure",
    "evaporation",
    "sunshine",
    "soil"
]

for column in df.columns:

    if any(
        keyword in column.lower()
        for keyword in weather_keywords
    ):

        values = pd.to_numeric(
            df[column],
            errors="coerce"
        )

        print("\nFeature:", column)
        print("Valid records:", values.notna().sum())
        print("Missing records:", values.isna().sum())
        print("Minimum:", values.min())
        print("Maximum:", values.max())
        print("Average:", round(values.mean(), 3))

# 10. File information
print("\n10. FILE INFORMATION")

print(
    "File size:",
    round(SOURCE.stat().st_size / (1024 * 1024), 2),
    "MB"
)

print("\n" + "=" * 70)
print("WEATHER DATASET AUDIT COMPLETED")
print("=" * 70)