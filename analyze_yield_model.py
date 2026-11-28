import pandas as pd
import numpy as np
from pathlib import Path

ARTIFACT_DIR = Path("ml/advanced_artifacts")
DATASET_DIR = Path("ml/datasets")

TARGET = "yield_tonnes_per_hectare"

MODELS = {
    "historical": "Historical ExtraTrees",
    "observed_weather": "Observed Weather ExtraTrees",
    "preseason": "Pre-season HistoricalMedian"
}

crop_reports = []
district_reports = []
combination_reports = []

print("=" * 75)
print("ADVANCED YIELD MODEL RELIABILITY ANALYSIS")
print("=" * 75)


# =====================================================
# EVALUATION FUNCTION
# =====================================================

def calculate_metrics(group):

    actual = group[TARGET].to_numpy()

    predicted = group[
        "predicted_yield"
    ].to_numpy()

    errors = np.abs(actual - predicted)

    denominator = np.abs(actual).sum()

    wape = (
        errors.sum() / denominator * 100
        if denominator > 0
        else np.nan
    )

    return {
        "test_records": len(group),
        "actual_mean": actual.mean(),
        "predicted_mean": predicted.mean(),
        "MAE": errors.mean(),
        "RMSE": np.sqrt(
            np.mean((actual - predicted) ** 2)
        ),
        "WAPE": wape,
        "median_absolute_error": np.median(errors),
        "p90_absolute_error": np.quantile(errors, 0.90),
        "max_absolute_error": errors.max()
    }


# =====================================================
# ANALYZE EACH MODEL
# =====================================================

for model_name, display_name in MODELS.items():

    source = (
        ARTIFACT_DIR /
        f"{model_name}_test_predictions.csv"
    )

    df = pd.read_csv(source)

    print("\n" + "=" * 75)
    print("MODEL:", display_name)
    print("=" * 75)

    print("Test records:", len(df))

    print(
        "Districts:",
        df["district_name"].nunique()
    )

    print(
        "Crops:",
        df["crop_name"].nunique()
    )

    print("\nOVERALL ERROR STATISTICS")

    for key, value in calculate_metrics(df).items():
        print(key, ":", round(value, 4))

    # Crop-wise evaluation
    crop_rows = []

    for crop, group in df.groupby("crop_name"):

        row = {
            "model": model_name,
            "crop_name": crop,
            **calculate_metrics(group)
        }

        crop_rows.append(row)
        crop_reports.append(row)

    crop_df = pd.DataFrame(crop_rows)

    print("\nCROP-WISE PERFORMANCE")

    print(
        crop_df[
            [
                "crop_name",
                "test_records",
                "actual_mean",
                "predicted_mean",
                "MAE",
                "WAPE"
            ]
        ]
        .sort_values("WAPE")
        .round(3)
        .to_string(index=False)
    )

    # District-wise evaluation
    district_rows = []

    for district, group in df.groupby(
        "district_name"
    ):

        row = {
            "model": model_name,
            "district_name": district,
            **calculate_metrics(group)
        }

        district_rows.append(row)
        district_reports.append(row)

    district_df = pd.DataFrame(district_rows)

    print("\nDISTRICT-WISE PERFORMANCE")

    print(
        district_df[
            [
                "district_name",
                "test_records",
                "MAE",
                "WAPE"
            ]
        ]
        .sort_values("WAPE")
        .round(3)
        .to_string(index=False)
    )

    # Crop + district + season performance
    keys = [
        "district_name",
        "crop_name",
        "season"
    ]

    for values, group in df.groupby(keys):

        combination_reports.append({
            "model": model_name,
            "district_name": values[0],
            "crop_name": values[1],
            "season": values[2],
            **calculate_metrics(group)
        })

    # Largest prediction errors
    df["absolute_error"] = np.abs(
        df[TARGET] - df["predicted_yield"]
    )

    print("\nTOP 10 LARGEST PREDICTION ERRORS")

    print(
        df.sort_values(
            "absolute_error",
            ascending=False
        )[
            [
                "district_name",
                "crop_name",
                "season",
                "year_start",
                TARGET,
                "predicted_yield",
                "absolute_error"
            ]
        ]
        .head(10)
        .round(3)
        .to_string(index=False)
    )


# =====================================================
# HISTORICAL DATA COVERAGE
# =====================================================

historical = pd.read_csv(
    DATASET_DIR /
    "karnataka_yield_baseline_training.csv"
)

# Use only years available to evaluated models
historical = historical[
    historical["year_start"] <= 2020
].copy()

coverage = historical.groupby(
    ["district_name", "crop_name", "season"]
).agg(
    historical_records=(TARGET, "size"),
    historical_years=("year_start", "nunique"),
    first_year=("year_start", "min"),
    latest_year=("year_start", "max"),
    median_yield=(TARGET, "median")
).reset_index()


# Initial data support categories
coverage["data_support"] = np.select(
    [
        coverage["historical_years"] >= 10,
        coverage["historical_years"] >= 5
    ],
    [
        "10+ historical years",
        "5-9 historical years"
    ],
    default="Less than 5 historical years"
)

print("\n" + "=" * 75)
print("HISTORICAL DATA COVERAGE")
print("=" * 75)

print(
    "District-crop-season combinations:",
    len(coverage)
)

print("\nDATA SUPPORT DISTRIBUTION")

print(
    coverage["data_support"]
    .value_counts()
    .to_string()
)

print("\nDISTRICT COVERAGE")

print(
    coverage.groupby("district_name")
    .size()
    .sort_values(ascending=False)
    .to_string()
)


# =====================================================
# CROP YIELD PLAUSIBILITY AUDIT
# =====================================================

print("\n" + "=" * 75)
print("CROP YIELD PLAUSIBILITY AUDIT")
print("=" * 75)

yield_statistics = historical.groupby(
    "crop_name"
)[TARGET].agg(
    records="size",
    minimum="min",
    median="median",
    maximum="max"
).reset_index()

print(
    yield_statistics
    .sort_values("maximum", ascending=False)
    .round(3)
    .to_string(index=False)
)


# =====================================================
# SAVE REPORTS
# =====================================================

pd.DataFrame(crop_reports).round(4).to_csv(
    ARTIFACT_DIR / "detailed_crop_evaluation.csv",
    index=False
)

pd.DataFrame(district_reports).round(4).to_csv(
    ARTIFACT_DIR / "detailed_district_evaluation.csv",
    index=False
)

pd.DataFrame(combination_reports).round(4).to_csv(
    ARTIFACT_DIR / "crop_district_season_evaluation.csv",
    index=False
)

coverage.round(4).to_csv(
    ARTIFACT_DIR / "historical_data_coverage.csv",
    index=False
)

yield_statistics.round(4).to_csv(
    ARTIFACT_DIR / "crop_yield_statistics.csv",
    index=False
)

print("\nREPORTS SAVED TO:", ARTIFACT_DIR)

print("\n" + "=" * 75)
print("MODEL RELIABILITY ANALYSIS COMPLETED")
print("=" * 75)