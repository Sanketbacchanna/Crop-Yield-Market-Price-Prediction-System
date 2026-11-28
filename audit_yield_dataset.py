import pandas as pd

DATASET_PATH = "ml/datasets/Crop_Yield_Cleaned.csv"

df = pd.read_csv(DATASET_PATH)

print("=" * 70)
print("KARNATAKA CROP YIELD DATASET AUDIT")
print("=" * 70)

# 1. Basic information
print("\n1. BASIC INFORMATION")
print("Total records:", len(df))
print("Total columns:", len(df.columns))
print("Duplicate records:", df.duplicated().sum())

# 2. District coverage
print("\n2. DISTRICT COVERAGE")
print("Total districts:", df["district"].nunique())

print(df["district"].value_counts().to_string())

# 3. Crop coverage
print("\n3. CROP COVERAGE")
print("Total crops:", df["crop"].nunique())

print(df["crop"].value_counts().to_string())

# 4. Year coverage
print("\n4. YEAR COVERAGE")
print("Starting year:", df["crop_year"].min())
print("Ending year:", df["crop_year"].max())

print(df["crop_year"].value_counts().sort_index())

# 5. Season coverage
print("\n5. SEASON COVERAGE")
print(df["season"].value_counts().to_string())

# 6. Measurement units
print("\n6. MEASUREMENT UNITS")
print("Area units:")
print(df["area_unit"].value_counts())

print("\nProduction units:")
print(df["production_unit"].value_counts())

# 7. Investigate field_1
print("\n7. FIELD_1 COLUMN")
print(df["field_1"].value_counts().head(20))

# 8. Yield statistics
print("\n8. YIELD STATISTICS")
print(df["yield"].describe())

print("Negative yield:", (df["yield"] < 0).sum())
print("Zero yield:", (df["yield"] == 0).sum())
print("Invalid area:", (df["area"] <= 0).sum())

# 9. Crop and district coverage
print("\n9. CROPS AVAILABLE PER DISTRICT")

district_coverage = (
    df.groupby("district")["crop"]
    .nunique()
    .sort_values(ascending=False)
)

print(district_coverage.to_string())

# 10. Crop and year coverage
print("\n10. CROP-WISE YEAR COVERAGE")

crop_year_coverage = df.groupby("crop").agg(
    records=("crop", "size"),
    starting_year=("crop_year", "min"),
    ending_year=("crop_year", "max"),
    districts=("district", "nunique")
)

print(crop_year_coverage.to_string())

print("\n" + "=" * 70)
print("DATASET AUDIT COMPLETED")
print("=" * 70)
