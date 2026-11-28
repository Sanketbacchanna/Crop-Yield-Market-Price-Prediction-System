import pandas as pd
from pathlib import Path

DATASET_DIR = Path("ml/datasets")

SOURCE = (
    DATASET_DIR /
    "karnataka_yield_advanced_cleaned.csv"
)

TARGET = "yield_tonnes_per_hectare"

df = pd.read_csv(SOURCE)

print("=" * 75)
print("FINAL DEPLOYMENT YIELD DATA AUDIT")
print("=" * 75)

# 1. Complete dataset coverage

print("\nCOMPLETE DATASET")

print("Records:", len(df))
print("Districts:", df["district_name"].nunique())
print("Crops:", df["crop_name"].nunique())

print(
    "Year range:",
    df["year_start"].min(),
    "to",
    df["year_start"].max()
)

# 2. Compare old and recent data

old_data = df[df["year_start"] <= 2020]

recent_data = df[
    df["year_start"].between(2021, 2022)
]

print("\nTRAINING DATA COMPARISON")

print("Existing training records:", len(old_data))
print("Additional recent records:", len(recent_data))

print(
    "Existing training districts:",
    old_data["district_name"].nunique()
)

print(
    "Complete dataset districts:",
    df["district_name"].nunique()
)

new_districts = sorted(
    set(df["district_name"])
    - set(old_data["district_name"])
)

print("Newly available districts:", new_districts)

# 3. Vijayanagara district audit

vijayanagara = df[
    df["district_name"] == "Vijayanagara"
]

print("\nVIJAYANAGARA DISTRICT")

print("Records:", len(vijayanagara))

print(
    "Available years:",
    sorted(
        vijayanagara["year_start"].unique()
    )
)

print(
    "Available crops:",
    vijayanagara["crop_name"].nunique()
)

print(
    vijayanagara.groupby(
        ["crop_name", "season"]
    )[TARGET].agg(
        records="size",
        minimum="min",
        median="median",
        maximum="max"
    ).round(3).to_string()
)

# 4. Crop production unit investigation

special_crops = [
    "Arecanut",
    "Arcanut (Processed)",
    "Atcanut (Raw)",
    "Cashewnut",
    "Cashewnut Processed",
    "Cashewnut Raw",
    "Mesta"
]

special = df[
    df["crop_name"].isin(special_crops)
]

print("\nSPECIAL CROP YIELD AUDIT")

print(
    special.groupby(
        "crop_name"
    )[TARGET].agg(
        records="size",
        minimum="min",
        median="median",
        maximum="max"
    ).round(3).to_string()
)

print("\nSPECIAL CROP YEAR-WISE YIELDS")

print(
    special.groupby(
        ["crop_name", "year_start"]
    )[TARGET].agg(
        records="size",
        median="median",
        maximum="max"
    ).round(3).to_string()
)

# 5. Arecanut investigation

arecanut = df[
    (df["district_name"] == "Dakshina Kannada")
    & (df["crop_name"] == "Arecanut")
]

print("\nDAKSHINA KANNADA ARECANUT RECORDS")

columns = [
    "year_start",
    "original_crop_name",
    "season",
    "area_hectares",
    "production_tonnes",
    TARGET
]

print(
    arecanut[columns]
    .sort_values("year_start")
    .to_string(index=False)
)

# 6. Historical data freshness

coverage = df.groupby(
    ["district_name", "crop_name", "season"]
).agg(
    historical_records=(TARGET, "size"),
    historical_years=("year_start", "nunique"),
    first_year=("year_start", "min"),
    latest_year=("year_start", "max"),
    median_yield=(TARGET, "median")
).reset_index()

coverage["years_since_latest_record"] = (
    2026 - coverage["latest_year"]
)

print("\nHISTORICAL DATA FRESHNESS")

print(
    "Total combinations:",
    len(coverage)
)

print(
    "Latest record before 2015:",
    (coverage["latest_year"] < 2015).sum()
)

print(
    "Latest record from 2015 to 2020:",
    coverage["latest_year"]
    .between(2015, 2020).sum()
)

print(
    "Latest record from 2021 to 2022:",
    coverage["latest_year"]
    .between(2021, 2022).sum()
)

# 7. Recent district coverage

print("\nRECENT DISTRICT COVERAGE")

print(
    recent_data.groupby(
        "district_name"
    ).size().sort_values(
        ascending=False
    ).to_string()
)

# 8. Save deployment coverage report

OUTPUT = (
    DATASET_DIR /
    "karnataka_deployment_yield_coverage.csv"
)

coverage.to_csv(
    OUTPUT,
    index=False
)

print("\nCoverage report saved:", OUTPUT)

print("\n" + "=" * 75)
print("DEPLOYMENT DATA AUDIT COMPLETED")
print("=" * 75)