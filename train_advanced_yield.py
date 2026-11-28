import json
import time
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
    mean_squared_error,
    r2_score
)

from xgboost import XGBRegressor


# =====================================================
# CONFIGURATION
# =====================================================

DATASET_DIR = Path("ml/datasets")

ARTIFACT_DIR = Path("ml/advanced_artifacts")

ARTIFACT_DIR.mkdir(
    parents=True,
    exist_ok=True
)

TARGET = "yield_tonnes_per_hectare"

CATEGORICAL_FEATURES = [
    "district_name",
    "crop_name",
    "season"
]

KEYS = [
    "district_name",
    "crop_name",
    "season",
    "year_start"
]

DATASETS = {
    "historical": (
        DATASET_DIR /
        "karnataka_yield_baseline_training.csv"
    ),

    "observed_weather": (
        DATASET_DIR /
        "karnataka_yield_weather_training.csv"
    ),

    "preseason": (
        DATASET_DIR /
        "karnataka_yield_preseason_training.csv"
    )
}

TRAIN_END = 2018
VALIDATION_END = 2020

results = []
selected_results = []
crop_results = []
district_results = []


# =====================================================
# EVALUATION METRICS
# =====================================================

def evaluate(y_true, y_pred):

    y_pred = np.maximum(y_pred, 0)

    mae = mean_absolute_error(
        y_true, y_pred
    )

    rmse = np.sqrt(
        mean_squared_error(y_true, y_pred)
    )

    r2 = r2_score(y_true, y_pred)

    denominator = np.abs(y_true).sum()

    wape = (
        np.abs(y_true - y_pred).sum()
        / denominator * 100
        if denominator > 0
        else np.nan
    )

    return {
        "MAE": round(float(mae), 6),
        "RMSE": round(float(rmse), 6),
        "R2": round(float(r2), 6),
        "WAPE": round(float(wape), 6)
    }


# =====================================================
# HISTORICAL MEDIAN BASELINE
# =====================================================

def fit_median(train):

    return {
        "district_crop_season": train.groupby(
            ["district_name", "crop_name", "season"]
        )[TARGET].median().to_dict(),

        "crop_season": train.groupby(
            ["crop_name", "season"]
        )[TARGET].median().to_dict(),

        "crop": train.groupby(
            "crop_name"
        )[TARGET].median().to_dict(),

        "global": float(train[TARGET].median())
    }


def predict_median(model, data):

    predictions = []

    for row in data.itertuples(index=False):

        district = row.district_name
        crop = row.crop_name
        season = row.season

        value = model[
            "district_crop_season"
        ].get((district, crop, season))

        if value is None:
            value = model[
                "crop_season"
            ].get((crop, season))

        if value is None:
            value = model["crop"].get(crop)

        if value is None:
            value = model["global"]

        predictions.append(value)

    return np.array(predictions)


# =====================================================
# MACHINE LEARNING ALGORITHMS
# =====================================================

def get_algorithms():

    return {
        "RandomForest": RandomForestRegressor(
            n_estimators=200,
            max_depth=20,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1
        ),

        "ExtraTrees": ExtraTreesRegressor(
            n_estimators=200,
            max_depth=25,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1
        ),

        "XGBoost": XGBRegressor(
            n_estimators=400,
            max_depth=6,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            objective="reg:squarederror",
            random_state=42,
            tree_method="hist",
            n_jobs=-1
        )
    }


# =====================================================
# PREPROCESSING PIPELINE
# =====================================================

def build_pipeline(algorithm, numeric_features):

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(
                    handle_unknown="ignore"
                ),
                CATEGORICAL_FEATURES
            ),

            (
                "numerical",
                "passthrough",
                numeric_features
            )
        ]
    )

    return Pipeline([
        ("preprocessor", preprocessor),
        ("model", algorithm)
    ])


# =====================================================
# COMMON TEST DATASET
# =====================================================

common_keys = pd.read_csv(
    DATASETS["preseason"]
)

common_keys = common_keys.loc[
    common_keys["year_start"] > VALIDATION_END,
    KEYS
].drop_duplicates()

print("=" * 75)
print("ADVANCED CROP YIELD MODEL TRAINING")
print("=" * 75)

print(
    "\nCommon test records:",
    len(common_keys)
)


# =====================================================
# TRAIN ALL MODEL CONFIGURATIONS
# =====================================================

for dataset_name, dataset_path in DATASETS.items():

    print("\n" + "=" * 75)
    print("DATASET:", dataset_name.upper())
    print("=" * 75)

    df = pd.read_csv(dataset_path)

    # Define allowed input features
    features = KEYS.copy()

    if dataset_name == "observed_weather":

        features += [
            column for column in df.columns
            if column not in KEYS + [TARGET]
        ]

    elif dataset_name == "preseason":

        features += [
            column for column in df.columns
            if column.startswith("historical_")
        ]

    numeric_features = [
        column for column in features
        if column not in CATEGORICAL_FEATURES
    ]

    # Chronological splitting
    train = df[
        df["year_start"] <= TRAIN_END
    ].copy()

    validation = df[
        df["year_start"].between(
            TRAIN_END + 1,
            VALIDATION_END
        )
    ].copy()

    test = df[
        df["year_start"] > VALIDATION_END
    ].copy()

    train_validation = pd.concat(
        [train, validation],
        ignore_index=True
    )

    common_test = test.merge(
        common_keys,
        on=KEYS,
        how="inner",
        validate="one_to_one"
    )

    if len(common_test) != len(common_keys):
        raise ValueError(
            "Common test records do not match."
        )

    if any(
        part.empty
        for part in [train, validation, test]
    ):
        raise ValueError(
            "Empty chronological split."
        )

    print("Total records:", len(df))
    print("Training records:", len(train))
    print("Validation records:", len(validation))
    print("Testing records:", len(test))
    print("Common test records:", len(common_test))
    print("Input features:", len(features))

    validation_scores = {}

    # -------------------------------------------------
    # Historical median validation
    # -------------------------------------------------

    median_model = fit_median(train)

    median_predictions = predict_median(
        median_model,
        validation
    )

    metrics = evaluate(
        validation[TARGET].to_numpy(),
        median_predictions
    )

    validation_scores["HistoricalMedian"] = metrics

    print("\nHistoricalMedian validation:", metrics)

    results.append({
        "dataset": dataset_name,
        "algorithm": "HistoricalMedian",
        "split": "validation",
        **metrics
    })

    # -------------------------------------------------
    # ML algorithm validation
    # -------------------------------------------------

    for algorithm_name, algorithm in (
        get_algorithms().items()
    ):

        print("\nTraining:", algorithm_name)

        start = time.time()

        pipeline = build_pipeline(
            algorithm,
            numeric_features
        )

        pipeline.fit(
            train[features],
            train[TARGET]
        )

        predictions = pipeline.predict(
            validation[features]
        )

        metrics = evaluate(
            validation[TARGET].to_numpy(),
            predictions
        )

        validation_scores[algorithm_name] = metrics

        results.append({
            "dataset": dataset_name,
            "algorithm": algorithm_name,
            "split": "validation",
            **metrics
        })

        print("Validation metrics:", metrics)

        print(
            "Training time:",
            round(time.time() - start, 2),
            "seconds"
        )

    # -------------------------------------------------
    # Select using validation MAE only
    # -------------------------------------------------

    best_algorithm = min(
        validation_scores,
        key=lambda name:
        validation_scores[name]["MAE"]
    )

    print("\nSELECTED ALGORITHM:", best_algorithm)

    # Refit using training + validation
    if best_algorithm == "HistoricalMedian":

        final_model = fit_median(
            train_validation
        )

        test_predictions = predict_median(
            final_model,
            test
        )

        common_predictions = predict_median(
            final_model,
            common_test
        )

    else:

        final_model = build_pipeline(
            get_algorithms()[best_algorithm],
            numeric_features
        )

        final_model.fit(
            train_validation[features],
            train_validation[TARGET]
        )

        test_predictions = final_model.predict(
            test[features]
        )

        common_predictions = final_model.predict(
            common_test[features]
        )

    # -------------------------------------------------
    # Final testing
    # -------------------------------------------------

    test_metrics = evaluate(
        test[TARGET].to_numpy(),
        test_predictions
    )

    common_metrics = evaluate(
        common_test[TARGET].to_numpy(),
        common_predictions
    )

    print("\nFINAL TEST METRICS:", test_metrics)

    print(
        "COMMON TEST METRICS:",
        common_metrics
    )

    selected_results.append({
        "dataset": dataset_name,
        "algorithm": best_algorithm,
        "test_records": len(test),
        "common_test_records": len(common_test),
        "test_MAE": test_metrics["MAE"],
        "test_RMSE": test_metrics["RMSE"],
        "test_R2": test_metrics["R2"],
        "common_MAE": common_metrics["MAE"],
        "common_RMSE": common_metrics["RMSE"],
        "common_R2": common_metrics["R2"],
        "common_WAPE": common_metrics["WAPE"]
    })

    # -------------------------------------------------
    # Save prediction details
    # -------------------------------------------------

    prediction_df = test[
        KEYS + [TARGET]
    ].copy()

    prediction_df["predicted_yield"] = (
        np.maximum(test_predictions, 0)
    )

    prediction_df["absolute_error"] = np.abs(
        prediction_df[TARGET]
        - prediction_df["predicted_yield"]
    )

    prediction_df.to_csv(
        ARTIFACT_DIR /
        f"{dataset_name}_test_predictions.csv",
        index=False
    )

    # Crop-wise evaluation
    for crop, group in prediction_df.groupby(
        "crop_name"
    ):

        crop_results.append({
            "dataset": dataset_name,
            "crop_name": crop,
            "records": len(group),
            "MAE": group["absolute_error"].mean()
        })

    # District-wise evaluation
    for district, group in prediction_df.groupby(
        "district_name"
    ):

        district_results.append({
            "dataset": dataset_name,
            "district_name": district,
            "records": len(group),
            "MAE": group["absolute_error"].mean()
        })

    # -------------------------------------------------
    # Save model artifact
    # -------------------------------------------------

    model_path = (
        ARTIFACT_DIR /
        f"{dataset_name}_yield_model.joblib"
    )

    joblib.dump(
        final_model,
        model_path
    )

    metadata = {
        "dataset": dataset_name,
        "algorithm": best_algorithm,
        "features": features,
        "target": TARGET,
        "prediction_unit": "tonnes/hectare",
        "training_end_year": VALIDATION_END,
        "test_metrics": test_metrics,
        "common_test_metrics": common_metrics,

        "supported_crops": sorted(
            train_validation[
                "crop_name"
            ].unique().tolist()
        ),

        "supported_districts": sorted(
            train_validation[
                "district_name"
            ].unique().tolist()
        ),

        "preseason_eligible": (
            dataset_name != "observed_weather"
        )
    }

    with open(
        ARTIFACT_DIR /
        f"{dataset_name}_metadata.json",
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            metadata,
            file,
            indent=4
        )

    print("\nSaved model:", model_path)


# =====================================================
# SAVE MODEL COMPARISON REPORTS
# =====================================================

results_df = pd.DataFrame(results)

results_df.to_csv(
    ARTIFACT_DIR /
    "validation_model_comparison.csv",
    index=False
)

selected_df = pd.DataFrame(
    selected_results
)

selected_df.to_csv(
    ARTIFACT_DIR /
    "final_model_comparison.csv",
    index=False
)

pd.DataFrame(crop_results).to_csv(
    ARTIFACT_DIR /
    "crop_wise_evaluation.csv",
    index=False
)

pd.DataFrame(district_results).to_csv(
    ARTIFACT_DIR /
    "district_wise_evaluation.csv",
    index=False
)

print("\n" + "=" * 75)
print("ALL VALIDATION RESULTS")
print("=" * 75)

print(
    results_df.to_string(index=False)
)

print("\n" + "=" * 75)
print("FINAL MODEL COMPARISON")
print("=" * 75)

print(
    selected_df.to_string(index=False)
)

print("\nArtifacts saved to:", ARTIFACT_DIR)

print("\n" + "=" * 75)
print("ADVANCED YIELD MODEL TRAINING COMPLETED")
print("=" * 75)