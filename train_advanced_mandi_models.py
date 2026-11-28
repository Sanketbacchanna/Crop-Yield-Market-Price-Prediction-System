
from pathlib import Path
import json
import gc
import time
from importlib import import_module

try:
    import duckdb  # type: ignore[import-not-found]
except ImportError as exc:
    raise RuntimeError(
        "Missing required dependency 'duckdb'. Install it with: pip install duckdb"
    ) from exc

import pandas as pd
import numpy as np
import joblib

from sklearn.ensemble import RandomForestRegressor

try:
    XGBRegressor = import_module("xgboost").XGBRegressor
except ImportError as exc:
    raise RuntimeError(
        "Missing required dependency 'xgboost'. Install it with: pip install xgboost"
    ) from exc


ROOT = Path(__file__).resolve().parent

DATA_DIR = ROOT / "ml" / "market_price_data"

OUTPUT = ROOT / "ml" / "market_price_artifacts"

OUTPUT.mkdir(parents=True, exist_ok=True)

SOURCE = DATA_DIR / "mandi_timeseries_features.parquet"

if not SOURCE.exists():
    raise FileNotFoundError(SOURCE)


HORIZONS = [7, 15, 30]

RANDOM_STATE = 42

# Limit initial training size to reduce laptop RAM usage.
MAX_TRAIN_SAMPLES = 300000

MIN_TRAIN_SAMPLES_PER_SERIES = 90

PRICE_FEATURES = [
    "lag_1",
    "lag_7",
    "lag_14",
    "lag_30",
    "rolling_mean_7",
    "rolling_mean_30",
    "rolling_std_7"
]

FEATURE_COLUMNS = [
    "year",
    "month_sin",
    "month_cos",
    "weekday_sin",
    "weekday_cos",
    "log_current_price",
    "observations_last_7",
    "observations_last_30",
    "days_since_previous_observation"
]

for column in PRICE_FEATURES:

    FEATURE_COLUMNS.append(f"{column}_ratio")

    FEATURE_COLUMNS.append(f"{column}_missing")


def sql_path(path):
    return path.as_posix().replace("'", "''")


print("=" * 75)
print("ADVANCED MANDI MARKET PRICE MODEL TRAINING")
print("=" * 75)


# =============================================
# DATABASE CONNECTION
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")
con.execute("SET threads = 2")

con.execute(f"""
    SET temp_directory =
    '{sql_path(DATA_DIR / "duckdb_temp")}'
""")

con.execute(f"""
    CREATE VIEW features AS

    SELECT *

    FROM read_parquet('{sql_path(SOURCE)}')
""")


# =============================================
# FEATURE PREPROCESSING
# =============================================

def prepare_features(df):

    result = pd.DataFrame(index=df.index)

    current = df["modal_price"].astype(float)

    result["year"] = df["year"]

    result["month_sin"] = np.sin(
        2 * np.pi * df["month"] / 12
    )

    result["month_cos"] = np.cos(
        2 * np.pi * df["month"] / 12
    )

    result["weekday_sin"] = np.sin(
        2 * np.pi * df["day_of_week"] / 7
    )

    result["weekday_cos"] = np.cos(
        2 * np.pi * df["day_of_week"] / 7
    )

    result["log_current_price"] = np.log(current)

    result["observations_last_7"] = (
        df["observations_last_7"]
    )

    result["observations_last_30"] = (
        df["observations_last_30"]
    )

    result["days_since_previous_observation"] = (
        df["days_since_previous_observation"]
        .fillna(31)
        .clip(upper=365)
    )

    for column in PRICE_FEATURES:

        values = pd.to_numeric(
            df[column],
            errors="coerce"
        )

        result[f"{column}_missing"] = (
            values.isna().astype(int)
        )

        fallback = (
            0.0
            if column == "rolling_std_7"
            else current
        )

        result[f"{column}_ratio"] = (
            values.fillna(fallback) / current
        )

    result = result[FEATURE_COLUMNS]

    result = result.replace(
        [np.inf, -np.inf],
        np.nan
    )

    if result.isna().any().any():

        raise ValueError(
            "Unexpected missing model features."
        )

    return result.astype("float32")


# =============================================
# TARGET TRANSFORMATION
# =============================================

def prepare_target(df):

    return np.log(

        df["actual_price"].to_numpy(dtype=float)

        / df["modal_price"].to_numpy(dtype=float)

    ).astype("float32")


def restore_prices(model, X, current):

    predicted_log_ratio = model.predict(X)

    predicted = (

        np.asarray(current, dtype=float)

        * np.exp(
            predicted_log_ratio.astype(float)
        )

    )

    if not np.isfinite(predicted).all():

        raise ValueError(
            "Non-finite predicted prices detected."
        )

    return predicted


# =============================================
# BASELINE FORECAST
# =============================================

def weighted_average(df):

    current = df["modal_price"].to_numpy()

    mean7 = df["rolling_mean_7"].fillna(
        df["modal_price"]
    ).to_numpy()

    mean30 = df["rolling_mean_30"].fillna(
        df["modal_price"]
    ).to_numpy()

    return (

        0.60 * current

        + 0.30 * mean7

        + 0.10 * mean30

    )


# =============================================
# EVALUATION METRICS
# =============================================

def calculate_metrics(actual, predicted, current):

    actual = np.asarray(actual, dtype=float)

    predicted = np.asarray(predicted, dtype=float)

    current = np.asarray(current, dtype=float)

    errors = actual - predicted

    absolute_errors = np.abs(errors)

    return {

        "samples": int(len(actual)),

        "mae": float(
            absolute_errors.mean()
        ),

        "rmse": float(
            np.sqrt(np.mean(errors ** 2))
        ),

        "mape_pct": float(
            100 * np.mean(
                absolute_errors / actual
            )
        ),

        "wape_pct": float(
            100 * absolute_errors.sum()
            / np.abs(actual).sum()
        ),

        "direction_accuracy_pct": float(

            100 * np.mean(

                np.sign(actual - current)

                == np.sign(predicted - current)

            )

        )

    }


# =============================================
# MODEL CONFIGURATION
# =============================================

def create_models():

    return {

        "RandomForest": RandomForestRegressor(

            n_estimators=100,

            max_depth=14,

            min_samples_leaf=10,

            max_features=0.8,

            n_jobs=2,

            random_state=RANDOM_STATE

        ),

        "XGBoost": XGBRegressor(

            n_estimators=300,

            max_depth=6,

            learning_rate=0.05,

            subsample=0.8,

            colsample_bytree=0.8,

            reg_lambda=1.0,

            objective="reg:squarederror",

            tree_method="hist",

            n_jobs=2,

            random_state=RANDOM_STATE

        )

    }


validation_reports = []

test_reports = []

district_reports = []

commodity_reports = []

series_reports = []

importance_reports = []

registry = {}


# =============================================
# TRAIN EACH FORECAST HORIZON
# =============================================

for horizon in HORIZONS:

    print("\n" + "=" * 75)

    print(f"{horizon}-DAY ADVANCED MODEL TRAINING")

    print("=" * 75)

    target = f"target_{horizon}"

    target_date = f"target_date_{horizon}"

    eligible = f"eligible_{horizon}"


    # =========================================
    # CHRONOLOGICAL SPLITTING
    # =========================================

    con.execute(f"""
        CREATE OR REPLACE TABLE horizon_data AS

        SELECT

            *,

            {target} AS actual_price,

            {target_date} AS forecast_target_date,

            CASE

                WHEN arrival_date <
                     DATE '2023-01-01'

                 AND {target_date} <
                     DATE '2023-01-01'

                THEN 'train'

                WHEN arrival_date >=
                     DATE '2023-01-01'

                 AND {target_date} <
                     DATE '2025-01-01'

                THEN 'validation'

                WHEN arrival_date >=
                     DATE '2025-01-01'

                 AND {target_date} <=
                     DATE '2026-04-20'

                THEN 'test'

                ELSE 'excluded'

            END AS dataset_split

        FROM features

        WHERE {eligible}

          AND ISFINITE({target})

          AND {target} > 0

          AND ISFINITE(modal_price)

          AND modal_price > 0
    """)


    # =========================================
    # SELECT SUPPORTED SERIES
    # =========================================

    con.execute(f"""
        CREATE OR REPLACE TABLE supported_series AS

        SELECT

            series_id,

            COUNT(*) AS training_samples

        FROM horizon_data

        WHERE dataset_split = 'train'

        GROUP BY series_id

        HAVING COUNT(*) >=
            {MIN_TRAIN_SAMPLES_PER_SERIES}
    """)


    con.execute("""
        CREATE OR REPLACE VIEW supported_data AS

        SELECT h.*

        FROM horizon_data h

        INNER JOIN supported_series s

            ON h.series_id = s.series_id
    """)


    # =========================================
    # LOAD TRAINING DATA
    # =========================================

    total_train = con.execute("""
        SELECT COUNT(*)

        FROM supported_data

        WHERE dataset_split = 'train'
    """).fetchone()[0]


    train = con.execute(f"""
        SELECT *

        FROM supported_data

        WHERE dataset_split = 'train'

        ORDER BY HASH(
            series_id,
            arrival_date,
            {RANDOM_STATE}
        )

        LIMIT {MAX_TRAIN_SAMPLES}
    """).df()


    validation = con.execute("""
        SELECT *

        FROM supported_data

        WHERE dataset_split = 'validation'
    """).df()


    test = con.execute("""
        SELECT *

        FROM supported_data

        WHERE dataset_split = 'test'
    """).df()


    print("\nAvailable training samples:",
          f"{total_train:,}")

    print("Selected training samples:",
          f"{len(train):,}")

    print("Validation samples:",
          f"{len(validation):,}")

    print("Test samples:",
          f"{len(test):,}")


    if train.empty or validation.empty or test.empty:

        print("Insufficient samples. Skipping.")

        continue


    # =========================================
    # PREPARE INPUT FEATURES
    # =========================================

    X_train = prepare_features(train)

    y_train = prepare_target(train)

    X_validation = prepare_features(validation)

    X_test = prepare_features(test)


    print("\nModel input features:",
          len(FEATURE_COLUMNS))


    # =========================================
    # BASELINE VALIDATION
    # =========================================

    baseline_validation = weighted_average(
        validation
    )

    baseline_metrics = calculate_metrics(

        validation["actual_price"],

        baseline_validation,

        validation["modal_price"]

    )

    horizon_validation = [{

        "horizon_days": horizon,

        "model": "WeightedAverage",

        **baseline_metrics

    }]


    # =========================================
    # TRAIN RANDOM FOREST AND XGBOOST
    # =========================================

    models = create_models()

    for name, model in models.items():

        print("\nTraining:", name)

        started = time.perf_counter()

        model.fit(X_train, y_train)

        elapsed = time.perf_counter() - started

        predicted = restore_prices(

            model,

            X_validation,

            validation["modal_price"]

        )

        metrics = calculate_metrics(

            validation["actual_price"],

            predicted,

            validation["modal_price"]

        )

        horizon_validation.append({

            "horizon_days": horizon,

            "model": name,

            **metrics

        })

        print(
            "Training time:",
            round(elapsed, 2),
            "seconds"
        )

        print(
            "Validation MAPE:",
            round(metrics["mape_pct"], 4)
        )


        # Save experimental trained model.

        joblib.dump(

            {

                "model": model,

                "feature_columns": FEATURE_COLUMNS,

                "target_transformation":
                    "log_future_price_over_current",

                "horizon_days": horizon,

                "unit_verified": False,

                "production_approved": False

            },

            OUTPUT /
            f"{name.lower()}_{horizon}d.joblib",

            compress=3

        )


        for feature, importance in zip(

            FEATURE_COLUMNS,

            model.feature_importances_

        ):

            importance_reports.append({

                "horizon_days": horizon,

                "model": name,

                "feature": feature,

                "importance": float(importance)

            })


    # =========================================
    # SELECT BEST MODEL ON VALIDATION
    # =========================================

    validation_comparison = (

        pd.DataFrame(horizon_validation)

        .sort_values("mape_pct")

    )

    validation_reports.extend(
        horizon_validation
    )

    print("\nVALIDATION MODEL COMPARISON")

    print(

        validation_comparison.round(4)

        .to_string(index=False)

    )

    best_model = str(

        validation_comparison.iloc[0]["model"]

    )

    print("\nSelected model:", best_model)


    # =========================================
    # TEST MODEL COMPARISON
    # =========================================

    predictions = {

        "WeightedAverage":
            weighted_average(test)

    }

    for name, model in models.items():

        predictions[name] = restore_prices(

            model,

            X_test,

            test["modal_price"]

        )


    horizon_test = []

    for name, predicted in predictions.items():

        metrics = calculate_metrics(

            test["actual_price"],

            predicted,

            test["modal_price"]

        )

        result = {

            "horizon_days": horizon,

            "model": name,

            "selected_on_validation":
                name == best_model,

            **metrics

        }

        horizon_test.append(result)

        test_reports.append(result)


    print("\nTEST MODEL COMPARISON")

    print(

        pd.DataFrame(horizon_test)

        .round(4)

        .to_string(index=False)

    )


    # =========================================
    # SELECTED MODEL TEST RESULTS
    # =========================================

    test["predicted_price"] = (
        predictions[best_model]
    )

    test["baseline_price"] = (
        predictions["WeightedAverage"]
    )

    test["absolute_error"] = (

        test["actual_price"]

        - test["predicted_price"]

    ).abs()

    test["absolute_percentage_error"] = (

        100 * test["absolute_error"]

        / test["actual_price"]

    )

    test["selected_model"] = best_model

    test["horizon_days"] = horizon


    selected_metrics = calculate_metrics(

        test["actual_price"],

        test["predicted_price"],

        test["modal_price"]

    )

    baseline_test_metrics = calculate_metrics(

        test["actual_price"],

        test["baseline_price"],

        test["modal_price"]

    )

    baseline_mape = (
        baseline_test_metrics["mape_pct"]
    )

    improvement = (

        100 * (

            baseline_mape

            - selected_metrics["mape_pct"]

        ) / baseline_mape

        if baseline_mape > 0

        else None

    )


    # =========================================
    # DISTRICT EVALUATION
    # =========================================

    for district, group in test.groupby(
        "district_name"
    ):

        district_reports.append({

            "horizon_days": horizon,

            "district_name": district,

            "model": best_model,

            "series": group["series_id"].nunique(),

            **calculate_metrics(

                group["actual_price"],

                group["predicted_price"],

                group["modal_price"]

            )

        })


    # =========================================
    # COMMODITY EVALUATION
    # =========================================

    for commodity, group in test.groupby(
        "commodity_id"
    ):

        commodity_reports.append({

            "horizon_days": horizon,

            "commodity_id": commodity,

            "display_name":
                group["display_name"].iloc[0],

            "model": best_model,

            "districts":
                group["district_name"].nunique(),

            **calculate_metrics(

                group["actual_price"],

                group["predicted_price"],

                group["modal_price"]

            )

        })


    # =========================================
    # INDIVIDUAL SERIES EVALUATION
    # =========================================

    for series, group in test.groupby("series_id"):

        series_reports.append({

            "horizon_days": horizon,

            "series_id": int(series),

            "district_name":
                group["district_name"].iloc[0],

            "market_id":
                group["market_id"].iloc[0],

            "market_name":
                group["market_name"].iloc[0],

            "commodity_id":
                group["commodity_id"].iloc[0],

            "display_name":
                group["display_name"].iloc[0],

            "variety":
                group["variety"].iloc[0],

            "grade":
                group["grade"].iloc[0],

            "model": best_model,

            **calculate_metrics(

                group["actual_price"],

                group["predicted_price"],

                group["modal_price"]

            )

        })


    # =========================================
    # SAVE TEST PREDICTIONS
    # =========================================

    prediction_columns = [

        "series_id",

        "district_name",

        "market_id",

        "market_name",

        "commodity_id",

        "display_name",

        "variety",

        "grade",

        "arrival_date",

        "forecast_target_date",

        "modal_price",

        "actual_price",

        "predicted_price",

        "baseline_price",

        "absolute_error",

        "absolute_percentage_error",

        "selected_model",

        "horizon_days"

    ]

    prediction_df = test[prediction_columns].copy()

    prediction_df["unit_verified"] = False

    prediction_df["exploratory_only"] = True

    con.register("prediction_df", prediction_df)

    prediction_path = (

        OUTPUT /

        f"advanced_test_predictions_{horizon}d.parquet"

    )

    con.execute(f"""
        COPY prediction_df

        TO '{sql_path(prediction_path)}'

        (FORMAT PARQUET, COMPRESSION ZSTD)
    """)

    con.unregister("prediction_df")


    # =========================================
    # MODEL REGISTRY
    # =========================================

    registry[str(horizon)] = {

        "selected_model": best_model,

        "model_file": (

            f"{best_model.lower()}_{horizon}d.joblib"

            if best_model != "WeightedAverage"

            else None

        ),

        "horizon_days": horizon,

        "available_training_samples":
            int(total_train),

        "used_training_samples": len(train),

        "validation_samples": len(validation),

        "test_samples": len(test),

        "test_districts":
            int(test["district_name"].nunique()),

        "test_commodities":
            int(test["commodity_id"].nunique()),

        "test_series":
            int(test["series_id"].nunique()),

        "selection_metric": "validation_mape",

        "test_metrics": selected_metrics,

        "baseline_test_metrics":
            baseline_test_metrics,

        "mape_improvement_vs_baseline_pct":
            improvement,

        "training_end_date": "2022-12-31",

        "validation_end_date": "2024-12-31",

        "test_end_date": "2026-04-20",

        "feature_columns": FEATURE_COLUMNS,

        "price_unit": "Unknown",

        "unit_verified": False,

        "independently_validated": False,

        "exploratory_only": True,

        "production_approved": False

    }


    print("\nSelected model:", best_model)

    print(
        "Test MAPE:",
        round(selected_metrics["mape_pct"], 4)
    )

    print(
        "MAPE improvement vs baseline:",
        improvement
    )


    # =========================================
    # RELEASE MEMORY
    # =========================================

    del train, validation, test

    del X_train, y_train, X_validation, X_test

    del models, model, predictions, prediction_df

    gc.collect()


# =============================================
# SAVE EVALUATION REPORTS
# =============================================

reports = {

    "advanced_validation_comparison.csv":
        validation_reports,

    "advanced_test_comparison.csv":
        test_reports,

    "advanced_district_evaluation.csv":
        district_reports,

    "advanced_commodity_evaluation.csv":
        commodity_reports,

    "advanced_series_evaluation.csv":
        series_reports,

    "advanced_feature_importance.csv":
        importance_reports

}

for filename, records in reports.items():

    pd.DataFrame(records).to_csv(

        OUTPUT / filename,

        index=False

    )


with open(

    OUTPUT / "advanced_market_model_registry.json",

    "w",

    encoding="utf-8"

) as file:

    json.dump(

        registry,

        file,

        indent=4,

        allow_nan=False

    )


# =============================================
# FINAL COMPARISON
# =============================================

print("\n" + "=" * 75)
print("FINAL ADVANCED MODEL COMPARISON")
print("=" * 75)

print(

    pd.DataFrame(test_reports)

    .round(4)

    .to_string(index=False)

)


# =============================================
# SELECTED MODEL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("SELECTED MARKET PRICE MODELS")
print("=" * 75)

for horizon, info in registry.items():

    print(f"\nForecast horizon: {horizon} days")

    print("Selected model:",
          info["selected_model"])

    print("Test samples:",
          info["test_samples"])

    print("Test districts:",
          info["test_districts"])

    print("Test commodities:",
          info["test_commodities"])

    print("Test series:",
          info["test_series"])

    print(

        "Test MAPE:",

        round(
            info["test_metrics"]["mape_pct"],
            4
        )

    )

    print(

        "Test WAPE:",

        round(
            info["test_metrics"]["wape_pct"],
            4
        )

    )

    print(

        "Improvement vs weighted baseline:",

        info["mape_improvement_vs_baseline_pct"]

    )


print("\n" + "=" * 75)
print("FINAL ADVANCED TRAINING SUMMARY")
print("=" * 75)

print("Forecast horizons evaluated:", len(registry))

print("Maximum training samples per horizon:",
      MAX_TRAIN_SAMPLES)

print("Artificial prices generated: 0")

print("Verified price units: 0")

print("Independent final validation: Pending")

print("Production forecasting approved: No")

print("Original datasets modified: 0")

print("\nArtifacts saved to:")

print(OUTPUT.resolve())

con.close()

print("\n" + "=" * 75)
print("ADVANCED MARKET PRICE MODEL TRAINING COMPLETED")
print("=" * 75)
