
from pathlib import Path
import json
import gc

import duckdb  # pyright: ignore[reportMissingImports]
import pandas as pd
import numpy as np
import joblib


ROOT = Path(__file__).resolve().parent

DATA_DIR = ROOT / "ml" / "market_price_data"

ARTIFACTS = ROOT / "ml" / "market_price_artifacts"

OUTPUT = ARTIFACTS / "hybrid_engine"

OUTPUT.mkdir(parents=True, exist_ok=True)

SOURCE = DATA_DIR / "mandi_timeseries_features.parquet"

HORIZONS = [7, 15, 30]

MIN_TRAIN_SAMPLES = 90

MIN_VALIDATION_SAMPLES = 30

MIN_IMPROVEMENT_PCT = 2.0

GLOBAL_FALLBACK = "RandomForest"

MODELS = [
    "WeightedAverage",
    "RandomForest",
    "XGBoost"
]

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

    FEATURE_COLUMNS.extend([
        f"{column}_ratio",
        f"{column}_missing"
    ])


KEY_COLUMNS = [
    "district_name",
    "market_id",
    "commodity_id",
    "variety",
    "grade"
]


def sql_path(path):
    return path.as_posix().replace("'", "''")


print("=" * 75)
print("HYBRID MANDI FORECASTING ENGINE")
print("=" * 75)


# =============================================
# DATABASE CONNECTION
# =============================================

if not SOURCE.exists():
    raise FileNotFoundError(SOURCE)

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
# Must match the original training script.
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
# LOAD EXISTING TRAINED MODELS
# =============================================

def load_models(horizon):

    models = {}

    for name in ["RandomForest", "XGBoost"]:

        path = (
            ARTIFACTS /
            f"{name.lower()}_{horizon}d.joblib"
        )

        if not path.exists():
            raise FileNotFoundError(path)

        artifact = joblib.load(path)

        if artifact["feature_columns"] != FEATURE_COLUMNS:

            raise ValueError(
                f"Feature mismatch: {path}"
            )

        if artifact["horizon_days"] != horizon:

            raise ValueError(
                f"Horizon mismatch: {path}"
            )

        models[name] = artifact["model"]

    return models


# =============================================
# GENERATE ALL MODEL PREDICTIONS
# =============================================

def generate_predictions(df, models):

    df = df.copy()

    current = df["modal_price"].to_numpy(
        dtype=float
    )

    mean7 = df["rolling_mean_7"].fillna(
        df["modal_price"]
    ).to_numpy()

    mean30 = df["rolling_mean_30"].fillna(
        df["modal_price"]
    ).to_numpy()

    df["WeightedAverage"] = (

        0.60 * current

        + 0.30 * mean7

        + 0.10 * mean30

    )

    X = prepare_features(df)

    for name, model in models.items():

        log_ratio = model.predict(X)

        df[name] = (

            current

            * np.exp(
                log_ratio.astype(float)
            )

        )

    for name in MODELS:

        values = df[name].to_numpy()

        if (
            not np.isfinite(values).all()
            or (values <= 0).any()
        ):

            raise ValueError(
                f"Invalid predictions: {name}"
            )

    return df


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
# SELECT MODEL USING VALIDATION DATA ONLY
# =============================================

def select_model(group):

    actual = group["actual_price"].to_numpy()

    scores = {}

    for name in MODELS:

        predicted = group[name].to_numpy()

        scores[name] = float(

            100 * np.mean(

                np.abs(actual - predicted)
                / actual

            )

        )

    baseline_mape = scores["WeightedAverage"]

    best_ml = min(

        ["RandomForest", "XGBoost"],

        key=lambda name: scores[name]

    )

    improvement = (

        100 * (

            baseline_mape - scores[best_ml]

        ) / baseline_mape

        if baseline_mape > 0

        else 0.0

    )

    if len(group) < MIN_VALIDATION_SAMPLES:

        selected = GLOBAL_FALLBACK

        reason = "Insufficient series validation"

    elif improvement >= MIN_IMPROVEMENT_PCT:

        selected = best_ml

        reason = "ML improved validation MAPE"

    else:

        selected = "WeightedAverage"

        reason = "Baseline retained"

    return selected, reason, scores, improvement


# =============================================
# OUTPUT COLLECTIONS
# =============================================

registry_rows = []

comparison_rows = []

selection_rows = []

district_rows = []

commodity_rows = []

metadata = {}


# =============================================
# PROCESS EACH FORECAST HORIZON
# =============================================

for horizon in HORIZONS:

    print("\n" + "=" * 75)

    print(f"{horizon}-DAY HYBRID FORECAST")

    print("=" * 75)

    target = f"target_{horizon}"

    target_date = f"target_date_{horizon}"

    eligibility = f"eligible_{horizon}"


    # =========================================
    # SAME CHRONOLOGICAL SPLITS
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

        WHERE {eligibility}

          AND ISFINITE({target})

          AND {target} > 0

          AND ISFINITE(modal_price)

          AND modal_price > 0
    """)


    # =========================================
    # SUPPORTED TRAINING SERIES
    # =========================================

    con.execute(f"""
        CREATE OR REPLACE TABLE supported_series AS

        SELECT

            series_id,

            COUNT(*) AS training_samples

        FROM horizon_data

        WHERE dataset_split = 'train'

        GROUP BY series_id

        HAVING COUNT(*) >= {MIN_TRAIN_SAMPLES}
    """)


    support = con.execute("""
        SELECT

            h.series_id,

            ANY_VALUE(h.district_name)
                AS district_name,

            ANY_VALUE(h.market_id)
                AS market_id,

            ANY_VALUE(h.market_name)
                AS market_name,

            ANY_VALUE(h.commodity_id)
                AS commodity_id,

            ANY_VALUE(h.display_name)
                AS display_name,

            ANY_VALUE(h.variety)
                AS variety,

            ANY_VALUE(h.grade)
                AS grade,

            s.training_samples

        FROM horizon_data h

        INNER JOIN supported_series s

            ON h.series_id = s.series_id

        WHERE h.dataset_split = 'train'

        GROUP BY h.series_id, s.training_samples
    """).df()


    # =========================================
    # LOAD VALIDATION DATA
    # =========================================

    validation = con.execute("""
        SELECT h.*

        FROM horizon_data h

        INNER JOIN supported_series s

            ON h.series_id = s.series_id

        WHERE h.dataset_split = 'validation'
    """).df()

    if validation.empty:

        raise ValueError(
            f"No validation data for {horizon} days"
        )

    print(
        "Validation samples:",
        f"{len(validation):,}"
    )

    models = load_models(horizon)

    validation = generate_predictions(
        validation,
        models
    )


    # =========================================
    # BUILD VALIDATION-BASED REGISTRY
    # =========================================

    choices = {}

    validation_groups = {

        int(series_id): group

        for series_id, group

        in validation.groupby("series_id")

    }

    horizon_registry = []

    for row in support.to_dict("records"):

        series_id = int(row["series_id"])

        group = validation_groups.get(series_id)

        if group is None:

            selected = GLOBAL_FALLBACK

            reason = "No series validation data"

            scores = {
                name: np.nan
                for name in MODELS
            }

            improvement = np.nan

            validation_samples = 0

        else:

            (
                selected,
                reason,
                scores,
                improvement
            ) = select_model(group)

            validation_samples = len(group)

        choices[series_id] = selected

        horizon_registry.append({

            **row,

            "horizon_days": horizon,

            "selected_model": selected,

            "selection_reason": reason,

            "validation_samples":
                validation_samples,

            "weighted_average_validation_mape":
                scores["WeightedAverage"],

            "random_forest_validation_mape":
                scores["RandomForest"],

            "xgboost_validation_mape":
                scores["XGBoost"],

            "best_ml_improvement_pct":
                improvement,

            "series_selection_supported":

                validation_samples
                >= MIN_VALIDATION_SAMPLES,

            "unit_verified": False,

            "exploratory_only": True,

            "production_approved": False

        })


    registry_df = pd.DataFrame(
        horizon_registry
    )

    registry_rows.extend(horizon_registry)

    selection_summary = (

        registry_df.groupby(

            [
                "selected_model",
                "selection_reason"
            ]

        )

        .size()

        .reset_index(name="series_count")

    )

    selection_summary.insert(
        0, "horizon_days", horizon
    )

    selection_rows.extend(
        selection_summary.to_dict("records")
    )

    print("\nVALIDATION-BASED MODEL SELECTION")

    print(
        selection_summary.to_string(index=False)
    )


    # =========================================
    # LOAD TEST DATA AFTER MODEL SELECTION
    # =========================================

    test = con.execute("""
        SELECT h.*

        FROM horizon_data h

        INNER JOIN supported_series s

            ON h.series_id = s.series_id

        WHERE h.dataset_split = 'test'
    """).df()

    if test.empty:

        raise ValueError(
            f"No test data for {horizon} days"
        )

    print("\nTest samples:", f"{len(test):,}")

    test = generate_predictions(
        test,
        models
    )

    test["selected_model"] = (
        test["series_id"].map(choices)
    )

    if test["selected_model"].isna().any():

        raise ValueError(
            "Missing hybrid model selection."
        )

    test["Hybrid"] = np.nan

    for name in MODELS:

        mask = test["selected_model"] == name

        test.loc[mask, "Hybrid"] = (
            test.loc[mask, name]
        )

    if test["Hybrid"].isna().any():

        raise ValueError(
            "Missing hybrid predictions."
        )


    # =========================================
    # COMPARE ALL MODELS ON SAME TEST DATA
    # =========================================

    horizon_comparison = []

    for name in MODELS + ["Hybrid"]:

        metrics = calculate_metrics(

            test["actual_price"],

            test[name],

            test["modal_price"]

        )

        result = {

            "horizon_days": horizon,

            "model": name,

            **metrics

        }

        horizon_comparison.append(result)

        comparison_rows.append(result)

    comparison = pd.DataFrame(
        horizon_comparison
    )

    print("\nTEST MODEL COMPARISON")

    print(

        comparison.round(4)

        .to_string(index=False)

    )


    # =========================================
    # IMPROVEMENT CALCULATION
    # =========================================

    hybrid_mape = float(

        comparison.loc[

            comparison["model"] == "Hybrid",

            "mape_pct"

        ].iloc[0]

    )

    rf_mape = float(

        comparison.loc[

            comparison["model"] == "RandomForest",

            "mape_pct"

        ].iloc[0]

    )

    baseline_mape = float(

        comparison.loc[

            comparison["model"] == "WeightedAverage",

            "mape_pct"

        ].iloc[0]

    )

    improvement_rf = (

        100 * (rf_mape - hybrid_mape) / rf_mape

        if rf_mape > 0

        else None

    )

    improvement_baseline = (

        100 * (

            baseline_mape - hybrid_mape

        ) / baseline_mape

        if baseline_mape > 0

        else None

    )

    print("\nHybrid MAPE:", round(hybrid_mape, 4))

    print(
        "Improvement vs Random Forest:",
        improvement_rf
    )

    print(
        "Improvement vs Weighted Average:",
        improvement_baseline
    )


    # =========================================
    # DISTRICT AND COMMODITY EVALUATION
    # =========================================

    for district, group in test.groupby(
        "district_name"
    ):

        district_rows.append({

            "horizon_days": horizon,

            "district_name": district,

            "series": group["series_id"].nunique(),

            **calculate_metrics(

                group["actual_price"],

                group["Hybrid"],

                group["modal_price"]

            )

        })

    for commodity_id, group in test.groupby(
        "commodity_id"
    ):

        commodity_rows.append({

            "horizon_days": horizon,

            "commodity_id": commodity_id,

            "display_name":
                group["display_name"].iloc[0],

            "districts":
                group["district_name"].nunique(),

            **calculate_metrics(

                group["actual_price"],

                group["Hybrid"],

                group["modal_price"]

            )

        })


    # =========================================
    # SAVE HYBRID TEST PREDICTIONS
    # =========================================

    columns = [

        "series_id",

        *KEY_COLUMNS,

        "market_name",

        "display_name",

        "arrival_date",

        "forecast_target_date",

        "modal_price",

        "actual_price",

        "selected_model",

        "WeightedAverage",

        "RandomForest",

        "XGBoost",

        "Hybrid"

    ]

    predictions = test[columns].copy()

    predictions["horizon_days"] = horizon

    predictions["unit_verified"] = False

    predictions["exploratory_only"] = True

    predictions["production_approved"] = False

    predictions["absolute_percentage_error"] = (

        100 * (

            predictions["actual_price"]

            - predictions["Hybrid"]

        ).abs()

        / predictions["actual_price"]

    )

    con.register(
        "prediction_df",
        predictions
    )

    path = (

        OUTPUT /

        f"hybrid_test_predictions_{horizon}d.parquet"

    )

    con.execute(f"""
        COPY prediction_df

        TO '{sql_path(path)}'

        (FORMAT PARQUET, COMPRESSION ZSTD)
    """)

    con.unregister("prediction_df")


    # =========================================
    # SAVE HORIZON METADATA
    # =========================================

    metadata[str(horizon)] = {

        "horizon_days": horizon,

        "supported_training_series":
            int(len(support)),

        "validation_samples":
            int(len(validation)),

        "test_samples":
            int(len(test)),

        "test_districts":
            int(test["district_name"].nunique()),

        "test_commodities":
            int(test["commodity_id"].nunique()),

        "series_specific_selection_count":

            int(
                registry_df[
                    "series_selection_supported"
                ].sum()
            ),

        "hybrid_test_mape": hybrid_mape,

        "random_forest_test_mape": rf_mape,

        "baseline_test_mape": baseline_mape,

        "improvement_vs_rf_pct": improvement_rf,

        "improvement_vs_baseline_pct":
            improvement_baseline,

        "unit_verified": False,

        "independently_validated": False,

        "production_approved": False

    }


    del validation, validation_groups

    del test, models, predictions

    gc.collect()


# =============================================
# SAVE FINAL REGISTRY AND REPORTS
# =============================================

reports = {

    "hybrid_model_registry.csv":
        registry_rows,

    "hybrid_model_selection_summary.csv":
        selection_rows,

    "hybrid_test_comparison.csv":
        comparison_rows,

    "hybrid_district_evaluation.csv":
        district_rows,

    "hybrid_commodity_evaluation.csv":
        commodity_rows

}

for filename, rows in reports.items():

    pd.DataFrame(rows).to_csv(

        OUTPUT / filename,

        index=False

    )


with open(

    OUTPUT / "hybrid_engine_metadata.json",

    "w",

    encoding="utf-8"

) as file:

    json.dump({

        "engine_name":
            "Karnataka Hybrid Mandi Forecasting Engine",

        "engine_version": "experimental_v1",

        "minimum_training_samples":
            MIN_TRAIN_SAMPLES,

        "minimum_validation_samples":
            MIN_VALIDATION_SAMPLES,

        "minimum_improvement_pct":
            MIN_IMPROVEMENT_PCT,

        "global_fallback":
            GLOBAL_FALLBACK,

        "selection_period": "2023-2024",

        "feature_columns": FEATURE_COLUMNS,

        "price_unit": "Unknown",

        "unit_verified": False,

        "independently_validated": False,

        "production_approved": False,

        "horizons": metadata

    },

        file,

        indent=4,

        allow_nan=False

    )


# =============================================
# FINAL MODEL COMPARISON
# =============================================

print("\n" + "=" * 75)
print("FINAL HYBRID MODEL COMPARISON")
print("=" * 75)

print(

    pd.DataFrame(comparison_rows)

    .round(4)

    .to_string(index=False)

)


print("\n" + "=" * 75)
print("HYBRID MODEL SELECTION SUMMARY")
print("=" * 75)

print(

    pd.DataFrame(selection_rows)

    .to_string(index=False)

)


print("\n" + "=" * 75)
print("FINAL HYBRID ENGINE SUMMARY")
print("=" * 75)

for horizon, info in metadata.items():

    print(f"\nForecast horizon: {horizon} days")

    print(

        "Hybrid MAPE:",

        round(info["hybrid_test_mape"], 4)

    )

    print(

        "Improvement vs Random Forest:",

        info["improvement_vs_rf_pct"]

    )

    print(

        "Improvement vs baseline:",

        info["improvement_vs_baseline_pct"]

    )


print("\nForecast horizons:", len(metadata))

print("Registry profiles:", len(registry_rows))

print("New ML models trained: 0")

print("Model selection based on: Validation data")

print("Verified price units: 0")

print("Independent validation: Pending")

print("Production forecasting approved: No")

print("Original datasets modified: 0")

print("\nArtifacts saved to:")

print(OUTPUT.resolve())

con.close()

print("\n" + "=" * 75)
print("HYBRID FORECASTING ENGINE PREPARATION COMPLETED")
print("=" * 75)
