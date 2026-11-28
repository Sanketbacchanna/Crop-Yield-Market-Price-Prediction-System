import pandas as pd
import numpy as np
from pathlib import Path

DATASET_DIR = Path("ml/datasets")

YIELD_SOURCE = (
    DATASET_DIR /
    "karnataka_yield_advanced_cleaned.csv"
)

WEATHER_SOURCE = (
    DATASET_DIR /
    "karnataka_seasonal_weather.csv"
)

BASELINE_OUTPUT = (
    DATASET_DIR /
    "karnataka_yield_baseline_training.csv"
)

WEATHER_OUTPUT = (
    DATASET_DIR /
    "karnataka_yield_weather_training.csv"
)

PRESEASON_OUTPUT = (
    DATASET_DIR /
    "karnataka_yield_preseason_training.csv"
)

UNMATCHED_OUTPUT = (
    DATASET_DIR /
    "karnataka_yield_weather_unmatched.csv"
)

print("=" * 70)
print("INTEGRATED CROP YIELD DATASET PREPARATION")
print("=" * 70)

# 1. Load datasets
yield_df = pd.read_csv(YIELD_SOURCE)
weather_df = pd.read_csv(WEATHER_SOURCE)

print("\nSOURCE DATASETS")
print("Agricultural records:", len(yield_df))
print("Seasonal weather records:", len(weather_df))

# 2. Define common joining columns
join_keys = [
    "district_name",
    "year_start",
    "season"
]

for df in [yield_df, weather_df]:

    df["district_name"] = (
        df["district_name"].str.strip()
    )

    df["season"] = df["season"].str.strip()

    df["year_start"] = (
        df["year_start"].astype(int)
    )

# 3. Define target variable
target = "yield_tonnes_per_hectare"

# 4. Define historical model features
base_features = [
    "district_name",
    "crop_name",
    "year_start",
    "season"
]

# 5. Define weather features
weather_features = [
    "avg_temperature_c",
    "avg_max_temperature_c",
    "avg_min_temperature_c",
    "highest_temperature_c",
    "lowest_temperature_c",
    "avg_humidity_pct",
    "total_rainfall_mm",
    "avg_daily_rainfall_mm",
    "maximum_daily_rainfall_mm",
    "rainy_days",
    "dry_days",
    "heavy_rain_days",
    "extreme_heat_days"
]

# 6. Validate agricultural records
invalid_yield = (
    ~np.isfinite(yield_df[target])
    | (yield_df[target] < 0)
)

print(
    "\nInvalid yield records:",
    invalid_yield.sum()
)

if invalid_yield.any():
    raise ValueError("Invalid yield values found.")

duplicate_yield = yield_df.duplicated(
    subset=base_features,
    keep=False
)

print(
    "Duplicate agricultural keys:",
    duplicate_yield.sum()
)

if duplicate_yield.any():
    raise ValueError(
        "Resolve duplicate agricultural keys."
    )

# 7. Validate weather records
duplicate_weather = weather_df.duplicated(
    subset=join_keys,
    keep=False
)

print(
    "Duplicate weather keys:",
    duplicate_weather.sum()
)

if duplicate_weather.any():
    raise ValueError(
        "Duplicate seasonal weather keys found."
    )

if not np.isfinite(
    weather_df[weather_features]
).all().all():

    raise ValueError(
        "Invalid weather feature values found."
    )

# 8. Prepare baseline training dataset
baseline_df = yield_df[
    base_features + [target]
].copy()

baseline_df.to_csv(
    BASELINE_OUTPUT,
    index=False
)

# 9. Merge observed seasonal weather
integrated_df = baseline_df.merge(
    weather_df[join_keys + weather_features],
    on=join_keys,
    how="left",
    validate="many_to_one",
    indicator=True
)

matched_df = integrated_df[
    integrated_df["_merge"] == "both"
].copy()

unmatched_df = integrated_df[
    integrated_df["_merge"] == "left_only"
].copy()

matched_df = matched_df.drop(
    columns=["_merge"]
)

unmatched_df = unmatched_df.drop(
    columns=["_merge"]
)

matched_df = matched_df[
    base_features + weather_features + [target]
]

matched_df.to_csv(
    WEATHER_OUTPUT,
    index=False
)

unmatched_df.to_csv(
    UNMATCHED_OUTPUT,
    index=False
)

# 10. Prepare historical climate features
# Use only previous agricultural years.
# Require at least 3 previous seasons.

weather_df = weather_df.sort_values(
    ["district_name", "season", "year_start"]
).copy()

climate_features = []

for column in weather_features:

    new_column = f"historical_{column}"

    weather_df[new_column] = (
        weather_df.groupby(
            ["district_name", "season"]
        )[column]
        .transform(
            lambda values:
            values.shift(1)
            .expanding(min_periods=3)
            .mean()
        )
    )

    climate_features.append(new_column)

weather_df["climate_history_years"] = (
    weather_df.groupby(
        ["district_name", "season"]
    ).cumcount()
)

# 11. Merge pre-season climate information
preseason_df = baseline_df.merge(
    weather_df[
        join_keys
        + climate_features
        + ["climate_history_years"]
    ],
    on=join_keys,
    how="inner",
    validate="many_to_one"
)

preseason_df = preseason_df.dropna(
    subset=climate_features
).copy()

preseason_df = preseason_df[
    base_features
    + climate_features
    + ["climate_history_years", target]
]

preseason_df = preseason_df.round(4)

preseason_df.to_csv(
    PRESEASON_OUTPUT,
    index=False
)

# 12. Display dataset summaries
def print_summary(name, df):

    print("\n" + "-" * 70)
    print(name)
    print("-" * 70)

    print("Records:", len(df))

    print(
        "Districts:",
        df["district_name"].nunique()
    )

    print(
        "Crops:",
        df["crop_name"].nunique()
    )

    print(
        "Year range:",
        df["year_start"].min(),
        "to",
        df["year_start"].max()
    )

    print(
        "Missing values:",
        df.isna().sum().sum()
    )

    print("\nRecords per year:")

    print(
        df["year_start"]
        .value_counts()
        .sort_index()
        .to_string()
    )

print_summary(
    "MODEL A: HISTORICAL YIELD DATASET",
    baseline_df
)

print_summary(
    "MODEL B: OBSERVED WEATHER DATASET",
    matched_df
)

print_summary(
    "MODEL C: PRE-SEASON CLIMATE DATASET",
    preseason_df
)

# 13. Matching statistics
print("\nWEATHER MATCHING SUMMARY")

print("Total yield records:", len(baseline_df))
print("Matched records:", len(matched_df))
print("Unmatched records:", len(unmatched_df))

print(
    "Matching percentage:",
    round(
        len(matched_df) / len(baseline_df) * 100,
        2
    ),
    "%"
)

# 14. Check unmatched district names
missing_weather_districts = sorted(
    set(yield_df["district_name"])
    - set(weather_df["district_name"])
)

print(
    "\nDistricts without weather:",
    missing_weather_districts
)

# 15. Check matching crops
print("\nOBSERVED WEATHER CROPS")

print(
    matched_df["crop_name"]
    .value_counts()
    .to_string()
)

print("\nPRE-SEASON DATASET CROPS")

print(
    preseason_df["crop_name"]
    .value_counts()
    .to_string()
)

# 16. Display first records
print("\nFIRST 3 INTEGRATED RECORDS")

print(
    matched_df.head(3)
    .to_string(index=False)
)

print("\nFIRST 3 PRE-SEASON RECORDS")

print(
    preseason_df.head(3)
    .to_string(index=False)
)

# 17. Output files
print("\nGENERATED DATASETS")

print("Historical model:", BASELINE_OUTPUT)
print("Weather model:", WEATHER_OUTPUT)
print("Pre-season model:", PRESEASON_OUTPUT)
print("Unmatched records:", UNMATCHED_OUTPUT)

print("\n" + "=" * 70)
print("INTEGRATED DATASET PREPARATION COMPLETED")
print("=" * 70)