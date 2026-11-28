
from pathlib import Path
from importlib import import_module
import json

import pandas as pd
import numpy as np

try:
    duckdb = import_module("duckdb")
except ModuleNotFoundError as exc:
    if exc.name != "duckdb":
        raise
    raise SystemExit(
        "Missing dependency 'duckdb'. Install it with: python -m pip install duckdb"
    ) from exc


ROOT = Path(__file__).resolve().parent

DATA_DIR = ROOT / "ml" / "market_price_data"

OUTPUT = ROOT / "ml" / "market_price_artifacts"

OUTPUT.mkdir(parents=True, exist_ok=True)

SOURCE = DATA_DIR / "mandi_timeseries_features.parquet"

if not SOURCE.exists():
    raise FileNotFoundError(SOURCE)


HORIZONS = [7, 15, 30]

MODELS = [
    "Persistence",
    "Lag7",
    "MovingAverage7",
    "MovingAverage30",
    "WeightedAverage"
]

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
print("MANDI BASELINE FORECAST MODEL EVALUATION")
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
# EVALUATION METRICS
# =============================================

def calculate_metrics(actual, predicted, current):

    actual = np.asarray(actual, dtype=float)
    predicted = np.asarray(predicted, dtype=float)
    current = np.asarray(current, dtype=float)

    errors = actual - predicted

    absolute_errors = np.abs(errors)

    denominator = np.abs(actual).sum()

    direction_actual = np.sign(actual - current)

    direction_predicted = np.sign(
        predicted - current
    )

    return {

        "samples": int(len(actual)),

        "mae": float(
            absolute_errors.mean()
        ),

        "rmse": float(
            np.sqrt(np.mean(errors ** 2))
        ),

        "wape_pct": float(
            100 * absolute_errors.sum()
            / denominator
        ) if denominator > 0 else None,

        "mape_pct": float(
            100 * np.mean(
                absolute_errors / actual
            )
        ),

        "direction_accuracy_pct": float(
            100 * np.mean(
                direction_actual
                == direction_predicted
            )
        )

    }


# =============================================
# BASELINE PREDICTIONS
# =============================================

def generate_predictions(df):

    current = df["modal_price"].to_numpy()

    lag7 = df["lag_7"].fillna(
        df["modal_price"]
    ).to_numpy()

    mean7 = df["rolling_mean_7"].fillna(
        df["modal_price"]
    ).to_numpy()

    mean30 = df["rolling_mean_30"].fillna(
        df["modal_price"]
    ).to_numpy()

    return {

        "Persistence": current,

        "Lag7": lag7,

        "MovingAverage7": mean7,

        "MovingAverage30": mean30,

        "WeightedAverage": (

            0.60 * current

            + 0.30 * mean7

            + 0.10 * mean30

        )

    }


# =============================================
# OUTPUT COLLECTIONS
# =============================================

split_reports = []

validation_reports = []

test_reports = []

district_reports = []

commodity_reports = []

series_reports = []

model_registry = {}


# =============================================
# EVALUATE EACH FORECAST HORIZON
# =============================================

for horizon in HORIZONS:

    print("\n" + "=" * 75)

    print(f"{horizon}-DAY FORECAST EVALUATION")

    print("=" * 75)

    target = f"target_{horizon}"

    target_date = f"target_date_{horizon}"

    eligibility = f"eligible_{horizon}"


    # =========================================
    # CHRONOLOGICAL SPLIT
    # =========================================

    con.execute(f"""
        CREATE OR REPLACE TABLE horizon_data AS

        SELECT

            *,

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

                ELSE 'boundary_excluded'

            END AS dataset_split

        FROM features

        WHERE {eligibility}

          AND ISFINITE({target})

          AND {target} > 0

          AND ISFINITE(modal_price)

          AND modal_price > 0
    """)


    # =========================================
    # REPORT SPLIT COVERAGE
    # =========================================

    split_summary = con.execute(f"""
        SELECT

            dataset_split,

            COUNT(*) AS samples,

            COUNT(DISTINCT district_name)
                AS districts,

            COUNT(DISTINCT commodity_id)
                AS commodities,

            COUNT(DISTINCT series_id)
                AS series,

            MIN(arrival_date)
                AS first_origin,

            MAX(arrival_date)
                AS latest_origin,

            MAX({target_date})
                AS latest_target

        FROM horizon_data

        GROUP BY dataset_split

        ORDER BY dataset_split
    """).df()

    split_summary.insert(
        0, "horizon_days", horizon
    )

    split_reports.append(split_summary)

    print("\nDataset split:")

    print(
        split_summary.to_string(index=False)
    )


    # =========================================
    # SELECT SERIES USING TRAINING DATA ONLY
    # =========================================

    con.execute("""
        CREATE OR REPLACE TABLE trained_series AS

        SELECT

            series_id,

            COUNT(*) AS training_samples

        FROM horizon_data

        WHERE dataset_split = 'train'

        GROUP BY series_id

        HAVING COUNT(*) >= 90
    """)


    # =========================================
    # LOAD VALIDATION AND TEST DATA
    # =========================================

    selected_columns = f"""

        h.series_id,

        h.district_name,

        h.market_id,

        h.market_name,

        h.commodity_id,

        h.display_name,

        h.variety,

        h.grade,

        h.arrival_date,

        h.{target_date} AS target_date,

        h.modal_price,

        h.lag_7,

        h.rolling_mean_7,

        h.rolling_mean_30,

        h.{target} AS actual_price

    """

    validation = con.execute(f"""

        SELECT {selected_columns}

        FROM horizon_data h

        INNER JOIN trained_series s

            ON h.series_id = s.series_id

        WHERE h.dataset_split = 'validation'

    """).df()

    test = con.execute(f"""

        SELECT {selected_columns}

        FROM horizon_data h

        INNER JOIN trained_series s

            ON h.series_id = s.series_id

        WHERE h.dataset_split = 'test'

    """).df()

    print(
        "\nSupported validation samples:",
        f"{len(validation):,}"
    )

    print(
        "Supported test samples:",
        f"{len(test):,}"
    )

    if validation.empty or test.empty:

        print("Insufficient evaluation samples.")

        continue


    # =========================================
    # VALIDATION MODEL COMPARISON
    # =========================================

    validation_predictions = (
        generate_predictions(validation)
    )

    horizon_validation = []

    for model_name in MODELS:

        metrics = calculate_metrics(

            validation["actual_price"],

            validation_predictions[model_name],

            validation["modal_price"]

        )

        result = {

            "horizon_days": horizon,

            "model": model_name,

            **metrics

        }

        horizon_validation.append(result)

        validation_reports.append(result)


    validation_comparison = (

        pd.DataFrame(horizon_validation)

        .sort_values("mape_pct")

    )

    print("\nValidation model comparison:")

    print(

        validation_comparison.round(4)

        .to_string(index=False)

    )


    # =========================================
    # SELECT BEST VALIDATION MODEL
    # =========================================

    best_model = str(

        validation_comparison.iloc[0]["model"]

    )

    print("\nSelected baseline:", best_model)


    # =========================================
    # FINAL TEST EVALUATION
    # =========================================

    test_predictions = generate_predictions(test)

    for model_name in MODELS:

        metrics = calculate_metrics(

            test["actual_price"],

            test_predictions[model_name],

            test["modal_price"]

        )

        test_reports.append({

            "horizon_days": horizon,

            "model": model_name,

            "selected_on_validation":
                model_name == best_model,

            **metrics

        })


    test["predicted_price"] = (
        test_predictions[best_model]
    )

    test["persistence_price"] = (
        test_predictions["Persistence"]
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

    test["unit_verified"] = False

    test["exploratory_only"] = True


    selected_metrics = calculate_metrics(

        test["actual_price"],

        test["predicted_price"],

        test["modal_price"]

    )

    persistence_metrics = calculate_metrics(

        test["actual_price"],

        test["persistence_price"],

        test["modal_price"]

    )

    print("\nSelected baseline test results:")

    for key, value in selected_metrics.items():

        if isinstance(value, float):

            print(f"{key}: {value:.4f}")

        else:

            print(f"{key}: {value}")


    # =========================================
    # DISTRICT-WISE EVALUATION
    # =========================================

    for district, group in test.groupby(
        "district_name"
    ):

        metrics = calculate_metrics(

            group["actual_price"],

            group["predicted_price"],

            group["modal_price"]

        )

        district_reports.append({

            "horizon_days": horizon,

            "district_name": district,

            "model": best_model,

            "series": group["series_id"].nunique(),

            **metrics

        })


    # =========================================
    # COMMODITY-WISE EVALUATION
    # =========================================

    for commodity_id, group in test.groupby(
        "commodity_id"
    ):

        metrics = calculate_metrics(

            group["actual_price"],

            group["predicted_price"],

            group["modal_price"]

        )

        commodity_reports.append({

            "horizon_days": horizon,

            "commodity_id": commodity_id,

            "display_name":
                group["display_name"].iloc[0],

            "districts":
                group["district_name"].nunique(),

            "model": best_model,

            **metrics

        })


    # =========================================
    # INDIVIDUAL SERIES EVALUATION
    # =========================================

    for series_id, group in test.groupby(
        "series_id"
    ):

        metrics = calculate_metrics(

            group["actual_price"],

            group["predicted_price"],

            group["modal_price"]

        )

        series_reports.append({

            "horizon_days": horizon,

            "series_id": int(series_id),

            **{

                column: group[column].iloc[0]

                for column in KEY_COLUMNS

            },

            "display_name":
                group["display_name"].iloc[0],

            "model": best_model,

            **metrics

        })


    # =========================================
    # SAVE TEST PREDICTIONS
    # =========================================

    con.register(
        "test_predictions_df", test
    )

    prediction_path = (

        OUTPUT /

        f"baseline_test_predictions_{horizon}d.parquet"

    )

    con.execute(f"""

        COPY test_predictions_df

        TO '{sql_path(prediction_path)}'

        (FORMAT PARQUET, COMPRESSION ZSTD)

    """)

    con.unregister("test_predictions_df")


    # =========================================
    # SAVE MODEL METADATA
    # =========================================

    persistence_mape = (
        persistence_metrics["mape_pct"]
    )

    improvement = (

        100 * (

            persistence_mape

            - selected_metrics["mape_pct"]

        ) / persistence_mape

        if persistence_mape > 0

        else None

    )

    model_registry[str(horizon)] = {

        "selected_model": best_model,

        "forecast_horizon_days": horizon,

        "selection_metric": "validation_mape",

        "validation_samples": len(validation),

        "test_samples": len(test),

        "test_districts":
            int(test["district_name"].nunique()),

        "test_commodities":
            int(test["commodity_id"].nunique()),

        "test_series":
            int(test["series_id"].nunique()),

        "test_metrics": selected_metrics,

        "persistence_test_metrics":
            persistence_metrics,

        "mape_improvement_vs_persistence_pct":
            improvement,

        "price_unit": "Unknown",

        "unit_verified": False,

        "exploratory_only": True,

        "production_approved": False

    }


# =============================================
# SAVE FINAL EVALUATION REPORTS
# =============================================

if split_reports:

    pd.concat(

        split_reports,

        ignore_index=True

    ).to_csv(

        OUTPUT / "baseline_dataset_splits.csv",

        index=False

    )


reports = {

    "baseline_validation_comparison.csv":
        validation_reports,

    "baseline_test_comparison.csv":
        test_reports,

    "baseline_district_evaluation.csv":
        district_reports,

    "baseline_commodity_evaluation.csv":
        commodity_reports,

    "baseline_series_evaluation.csv":
        series_reports

}

for filename, records in reports.items():

    pd.DataFrame(records).to_csv(

        OUTPUT / filename,

        index=False

    )


with open(

    OUTPUT / "baseline_model_registry.json",

    "w",

    encoding="utf-8"

) as file:

    json.dump(

        model_registry,

        file,

        indent=4,

        allow_nan=False

    )


# =============================================
# FINAL MODEL COMPARISON
# =============================================

print("\n" + "=" * 75)
print("FINAL BASELINE TEST COMPARISON")
print("=" * 75)

print(

    pd.DataFrame(test_reports)

    .round(4)

    .to_string(index=False)

)


# =============================================
# SELECTED MODELS SUMMARY
# =============================================

print("\n" + "=" * 75)
print("SELECTED BASELINE MODELS")
print("=" * 75)

for horizon, model in model_registry.items():

    print(f"\nForecast horizon: {horizon} days")

    print("Model:", model["selected_model"])

    print("Test samples:", model["test_samples"])

    print("Test districts:", model["test_districts"])

    print(
        "Test commodities:",
        model["test_commodities"]
    )

    print("Test series:", model["test_series"])

    print(

        "Test MAPE:",

        round(
            model["test_metrics"]["mape_pct"],
            4
        )

    )

    print(

        "MAPE improvement vs persistence:",

        model[
            "mape_improvement_vs_persistence_pct"
        ]

    )


print("\n" + "=" * 75)
print("FINAL BASELINE EVALUATION SUMMARY")
print("=" * 75)

print(
    "Forecast horizons evaluated:",
    len(model_registry)
)

print(
    "Baseline methods compared:",
    len(MODELS)
)

print("Artificial prices generated: 0")

print("Verified price units: 0")

print("Production forecasting approved: No")

print("Original datasets modified: 0")

print("\nArtifacts saved to:")
print(OUTPUT.resolve())

con.close()

print("\n" + "=" * 75)
print("BASELINE FORECAST EVALUATION COMPLETED")
print("=" * 75)
