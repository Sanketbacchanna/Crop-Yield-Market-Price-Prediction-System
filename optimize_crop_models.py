import json
import joblib
import numpy as np
import pandas as pd

from pathlib import Path
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import (
    RandomForestRegressor,
    ExtraTreesRegressor
)
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error
)
from xgboost import XGBRegressor


# =====================================================
# CONFIGURATION
# =====================================================

BASE_DIR = Path(__file__).resolve().parent

DATASET = BASE_DIR / "ml/datasets/karnataka_yield_baseline_training.csv"

OUTPUT = BASE_DIR / "ml/crop_specific_artifacts"

OUTPUT.mkdir(parents=True, exist_ok=True)

TARGET = "yield_tonnes_per_hectare"

FEATURES = [
    "district_name",
    "season",
    "year_start"
]

KEYS = ["district_name", "season"]

MIN_TRAIN_RECORDS = 30
MIN_VALIDATION_RECORDS = 10

results = []
registry = {}
prediction_reports = []


# =====================================================
# LOAD DATASET
# =====================================================

df = pd.read_csv(DATASET)

df = df.sort_values("year_start")

print("=" * 75)
print("CROP-SPECIFIC YIELD MODEL OPTIMIZATION")
print("=" * 75)

print("Total records:", len(df))
print("Districts:", df["district_name"].nunique())
print("Crops:", df["crop_name"].nunique())


# =====================================================
# EVALUATION
# =====================================================

def evaluate(actual, predicted):

    actual = np.asarray(actual)
    predicted = np.maximum(
        np.asarray(predicted), 0
    )

    errors = np.abs(actual - predicted)

    denominator = np.abs(actual).sum()

    return {
        "MAE": float(errors.mean()),

        "RMSE": float(
            np.sqrt(
                mean_squared_error(
                    actual, predicted
                )
            )
        ),

        "WAPE": float(
            errors.sum() / denominator * 100
        ) if denominator > 0 else None
    }


# =====================================================
# HISTORICAL MEDIAN MODELS
# =====================================================

def fit_median(data, recent_years=None):

    if recent_years is not None:

        latest_year = data["year_start"].max()

        data = data[
            data["year_start"]
            >= latest_year - recent_years + 1
        ]

    return {
        "district_season": data.groupby(
            KEYS
        )[TARGET].median().to_dict(),

        "season": data.groupby(
            "season"
        )[TARGET].median().to_dict(),

        "global": float(data[TARGET].median())
    }


def predict_median(model, data):

    predictions = []

    for row in data.itertuples(index=False):

        value = model["district_season"].get(
            (row.district_name, row.season)
        )

        if value is None:

            value = model["season"].get(
                row.season
            )

        if value is None:

            value = model["global"]

        predictions.append(value)

    return np.asarray(predictions)


# =====================================================
# ML ALGORITHMS
# =====================================================

def get_algorithms():

    return {
        "RandomForest": RandomForestRegressor(
            n_estimators=150,
            max_depth=12,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1
        ),

        "ExtraTrees": ExtraTreesRegressor(
            n_estimators=150,
            max_depth=15,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1
        ),

        "XGBoost": XGBRegressor(
            n_estimators=200,
            max_depth=4,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            objective="reg:squarederror",
            random_state=42,
            tree_method="hist",
            n_jobs=-1
        )
    }


def build_pipeline(model):

    preprocessor = ColumnTransformer([
        (
            "categorical",
            OneHotEncoder(
                handle_unknown="ignore"
            ),
            ["district_name", "season"]
        ),
        (
            "numeric",
            "passthrough",
            ["year_start"]
        )
    ])

    return Pipeline([
        ("preprocessor", preprocessor),
        ("model", model)
    ])


def fit_model(name, data):

    if name == "HistoricalMedian":

        return fit_median(data)

    if name == "RecentMedian":

        return fit_median(
            data,
            recent_years=5
        )

    pipeline = build_pipeline(
        get_algorithms()[name]
    )

    pipeline.fit(
        data[FEATURES],
        data[TARGET]
    )

    return pipeline


def predict_model(name, model, data):

    if name in [
        "HistoricalMedian",
        "RecentMedian"
    ]:

        predictions = predict_median(
            model, data
        )

    else:

        predictions = model.predict(
            data[FEATURES]
        )

    return np.maximum(predictions, 0)


# =====================================================
# TRAIN INDIVIDUAL CROP MODELS
# =====================================================

for index, (crop, data) in enumerate(
    df.groupby("crop_name"), start=1
):

    print("\n" + "-" * 75)
    print("CROP:", crop)

    train = data[
        data["year_start"] <= 2018
    ]

    validation = data[
        data["year_start"].between(2019, 2020)
    ]

    test = data[
        data["year_start"].between(2021, 2022)
    ]

    print("Training:", len(train))
    print("Validation:", len(validation))
    print("Testing:", len(test))

    if (
        len(train) < MIN_TRAIN_RECORDS
        or len(validation) < MIN_VALIDATION_RECORDS
        or test.empty
    ):

        print("SKIPPED: Insufficient evaluation data")

        registry[crop] = {
            "status": "insufficient_data",
            "training_records": len(train),
            "validation_records": len(validation),
            "test_records": len(test)
        }

        continue

    if train[TARGET].sum() <= 0:

        print("SKIPPED: No positive training yield")

        registry[crop] = {
            "status": "no_positive_training_yield"
        }

        continue

    algorithms = [
        "HistoricalMedian",
        "RecentMedian",
        "RandomForest",
        "ExtraTrees",
        "XGBoost"
    ]

    validation_scores = {}

    for algorithm in algorithms:

        model = fit_model(
            algorithm, train
        )

        predictions = predict_model(
            algorithm, model, validation
        )

        metrics = evaluate(
            validation[TARGET],
            predictions
        )

        validation_scores[algorithm] = metrics

        print(
            algorithm,
            "Validation MAE:",
            round(metrics["MAE"], 4)
        )

        results.append({
            "crop_name": crop,
            "algorithm": algorithm,
            "split": "validation",
            "records": len(validation),
            **metrics
        })

    # Select using validation results only
    best_algorithm = min(
        validation_scores,
        key=lambda name:
        validation_scores[name]["MAE"]
    )

    print("Selected:", best_algorithm)

    train_validation = pd.concat(
        [train, validation]
    )

    final_model = fit_model(
        best_algorithm,
        train_validation
    )

    test_predictions = predict_model(
        best_algorithm,
        final_model,
        test
    )

    test_metrics = evaluate(
        test[TARGET],
        test_predictions
    )

    print("Test metrics:", test_metrics)

    # Save individual crop model
    filename = f"crop_{index:03d}.joblib"

    joblib.dump(
        final_model,
        OUTPUT / filename
    )

    registry[crop] = {
        "status": "evaluated",
        "algorithm": best_algorithm,
        "model_file": filename,
        "training_records": len(train_validation),
        "test_records": len(test),
        "training_end_year": 2020,
        "test_metrics": test_metrics,
        "supported_districts": sorted(
            train_validation[
                "district_name"
            ].unique().tolist()
        ),
        "supported_seasons": sorted(
            train_validation[
                "season"
            ].unique().tolist()
        )
    }

    results.append({
        "crop_name": crop,
        "algorithm": best_algorithm,
        "split": "test",
        "records": len(test),
        **test_metrics
    })

    report = test[
        [
            "district_name",
            "crop_name",
            "season",
            "year_start",
            TARGET
        ]
    ].copy()

    report["predicted_yield"] = test_predictions
    report["algorithm"] = best_algorithm

    prediction_reports.append(report)


# =====================================================
# SAVE MODEL REGISTRY
# =====================================================

with open(
    OUTPUT / "crop_model_registry.json",
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        registry,
        file,
        indent=4
    )


# =====================================================
# SAVE EVALUATION REPORTS
# =====================================================

results_df = pd.DataFrame(results)

results_df.to_csv(
    OUTPUT / "crop_model_comparison.csv",
    index=False
)

test_results = results_df[
    results_df["split"] == "test"
].copy()

test_results.to_csv(
    OUTPUT / "selected_crop_models.csv",
    index=False
)

print("\n" + "=" * 75)
print("FINAL CROP MODEL RESULTS")
print("=" * 75)

print(
    test_results[
        [
            "crop_name",
            "algorithm",
            "records",
            "MAE",
            "WAPE"
        ]
    ]
    .sort_values("WAPE")
    .round(4)
    .to_string(index=False)
)


# =====================================================
# FAIR COMPARISON WITH EXISTING PRE-SEASON MODEL
# =====================================================

if prediction_reports:

    predictions = pd.concat(
        prediction_reports,
        ignore_index=True
    )

    predictions.to_csv(
        OUTPUT / "crop_specific_test_predictions.csv",
        index=False
    )

    previous_path = (
        BASE_DIR
        / "ml/advanced_artifacts/preseason_test_predictions.csv"
    )

    if not previous_path.exists():
        print("Previous model predictions not found:", previous_path)
        print("FAIR MODEL COMPARISON SKIPPED")
        previous = None
    else:
        previous = pd.read_csv(previous_path)

    merge_keys = [
        "district_name",
        "crop_name",
        "season",
        "year_start"
    ]

    if previous is None:
        comparison = pd.DataFrame()
    else:
        comparison = predictions.merge(
            previous[
                merge_keys + ["predicted_yield"]
            ],
            on=merge_keys,
            suffixes=("_new", "_old"),
            validate="one_to_one"
        )

    print("\nFAIR MODEL COMPARISON")
    print("Common records:", len(comparison))

    if not comparison.empty:

        old_metrics = evaluate(
            comparison[TARGET],
            comparison["predicted_yield_old"]
        )

        new_metrics = evaluate(
            comparison[TARGET],
            comparison["predicted_yield_new"]
        )

        print("Previous model:", old_metrics)
        print("Crop-specific model:", new_metrics)

        improvement = (
            (
                old_metrics["MAE"]
                - new_metrics["MAE"]
            )
            / old_metrics["MAE"] * 100
            if old_metrics["MAE"] > 0
            else None
        )

        print("MAE improvement (%):", improvement)

        comparison.to_csv(
            OUTPUT / "fair_model_comparison.csv",
            index=False
        )


# =====================================================
# FINAL SUMMARY
# =====================================================

print("\n" + "=" * 75)
print("FINAL SUMMARY")
print("=" * 75)

print("Total crop categories:", len(registry))

print(
    "Evaluated crop models:",
    sum(
        item["status"] == "evaluated"
        for item in registry.values()
    )
)

print(
    "Skipped crops:",
    sum(
        item["status"] != "evaluated"
        for item in registry.values()
    )
)

print("\nSELECTED ALGORITHMS")

print(
    test_results["algorithm"]
    .value_counts()
    .to_string()
)

print("\nArtifacts saved to:", OUTPUT)

print("=" * 75)
print("CROP-SPECIFIC MODEL OPTIMIZATION COMPLETED")
print("=" * 75)