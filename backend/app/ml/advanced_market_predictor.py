import math
from datetime import date, datetime, timedelta
from functools import lru_cache
from pathlib import Path

try:
    import duckdb  # type: ignore
except ImportError:
    duckdb = None

import joblib
import numpy as np
import pandas as pd


# ==========================================================
# FILE PATHS
# ==========================================================

PROJECT_ROOT = Path(__file__).resolve().parents[3]

FEATURE_DATA_PATH = (
    PROJECT_ROOT
    / "ml"
    / "market_price_data"
    / "mandi_timeseries_features.parquet"
)

ARTIFACT_DIR = (
    PROJECT_ROOT
    / "ml"
    / "market_price_artifacts"
)

REGISTRY_PATH = (
    ARTIFACT_DIR
    / "deployment_registry"
    / "mandi_deployment_registry.parquet"
)

SUPPORTED_HORIZONS = (7, 15, 30)

SUPPORTED_MODELS = (
    "WeightedAverage",
    "RandomForest",
    "XGBoost",
)


# ==========================================================
# DATABASE UTILITIES
# ==========================================================

def query_parquet(sql, parameters):
    connection = duckdb.connect(database=":memory:")

    try:
        connection.execute("SET memory_limit='512MB'")
        connection.execute("SET threads=2")

        result = connection.execute(sql, parameters)

        columns = [
            column[0]
            for column in result.description
        ]

        return [
            dict(zip(columns, row))
            for row in result.fetchall()
        ]

    finally:
        connection.close()


def normalize_date(value):
    if isinstance(value, datetime):
        return value.date()

    if isinstance(value, date):
        return value

    if isinstance(value, str):
        return datetime.fromisoformat(value).date()

    raise ValueError("Invalid historical observation date.")


def safe_number(value):
    if value is None:
        return None

    try:
        number = float(value)

        if not math.isfinite(number):
            return None

        return number

    except (ValueError, TypeError):
        return None


# ==========================================================
# LOAD TRAINED MODELS
# ==========================================================

@lru_cache(maxsize=6)
def load_market_model(model_name, horizon):
    if horizon not in SUPPORTED_HORIZONS:
        raise ValueError("Unsupported forecast horizon.")

    model_files = {
        "RandomForest": f"randomforest_{horizon}d.joblib",
        "XGBoost": f"xgboost_{horizon}d.joblib",
    }

    if model_name not in model_files:
        raise ValueError("Unsupported machine learning model.")

    model_path = ARTIFACT_DIR / model_files[model_name]

    if not model_path.exists():
        raise FileNotFoundError(
            f"Model artifact not found: {model_path.name}"
        )

    artifact = joblib.load(model_path)

    required_keys = {
        "model",
        "feature_columns",
        "target_transformation",
        "horizon_days",
    }

    if not required_keys.issubset(artifact):
        raise ValueError("Invalid model artifact structure.")

    if int(artifact["horizon_days"]) != horizon:
        raise ValueError("Model horizon mismatch.")

    if artifact["target_transformation"] != (
        "log_future_price_over_current"
    ):
        raise ValueError("Unsupported target transformation.")

    return artifact


# ==========================================================
# RETRIEVE DEPLOYMENT PROFILES
# ==========================================================

def get_forecast_profiles(
    district,
    commodity_id,
    market_id,
    variety,
    grade,
):
    if not REGISTRY_PATH.exists():
        raise FileNotFoundError(
            "Market deployment registry not found."
        )

    sql = """
        SELECT *
        FROM read_parquet(?)
        WHERE district_name = ?
          AND commodity_id = ?
          AND market_id = ?
          AND COALESCE(variety, '') = ?
          AND COALESCE(grade, '') = ?
        ORDER BY horizon_days
    """

    return query_parquet(
        sql,
        [
            str(REGISTRY_PATH),
            district,
            commodity_id,
            market_id,
            variety,
            grade,
        ],
    )


# ==========================================================
# RETRIEVE HISTORICAL FORECAST FEATURES
# ==========================================================

def get_historical_features(
    district,
    commodity_id,
    market_id,
    variety,
    grade,
    horizon,
    as_of_date=None,
    exact_origin_date=None,
):
    if horizon not in SUPPORTED_HORIZONS:
        raise ValueError("Unsupported forecast horizon.")

    if not FEATURE_DATA_PATH.exists():
        raise FileNotFoundError(
            "Historical feature dataset not found."
        )

    sql = f"""
        SELECT
            *,
            target_{horizon} AS actual_target_price,
            target_date_{horizon} AS actual_target_date
        FROM read_parquet(?)
        WHERE district_name = ?
          AND commodity_id = ?
          AND market_id = ?
          AND COALESCE(variety, '') = ?
          AND COALESCE(grade, '') = ?
          AND eligible_{horizon} = TRUE
          AND sufficient_recent_history = TRUE
          AND modal_price > 0
          AND isfinite(modal_price)
          AND target_{horizon} > 0
          AND isfinite(target_{horizon})
          AND arrival_date >= DATE '2025-01-01'
          AND target_date_{horizon} <= DATE '2026-04-20'
          AND target_date_{horizon} = arrival_date + {horizon}
    """

    parameters = [
        str(FEATURE_DATA_PATH),
        district,
        commodity_id,
        market_id,
        variety,
        grade,
    ]

    if as_of_date is not None:
        sql += " AND arrival_date <= ?"

        parameters.append(
            normalize_date(as_of_date)
        )

    if exact_origin_date is not None:
        sql += " AND arrival_date = ?"

        parameters.append(
            normalize_date(exact_origin_date)
        )

    # ORDER BY and LIMIT must always come last.

    sql += " ORDER BY arrival_date DESC LIMIT 1"

    records = query_parquet(
        sql,
        parameters,
    )

    return records[0] if records else None

# ==========================================================
# WEIGHTED AVERAGE MODEL
# ==========================================================

def predict_weighted_average(record):
    current = safe_number(record["modal_price"])

    if current is None or current <= 0:
        raise ValueError("Invalid historical modal price.")

    mean_7 = safe_number(record["rolling_mean_7"])
    mean_30 = safe_number(record["rolling_mean_30"])

    if mean_7 is None:
        mean_7 = current

    if mean_30 is None:
        mean_30 = current

    prediction = (
        0.60 * current
        + 0.30 * mean_7
        + 0.10 * mean_30
    )

    return float(prediction)


# ==========================================================
# MACHINE LEARNING FEATURE PREPROCESSING
# ==========================================================

def prepare_model_features(record, feature_columns):
    current = safe_number(record["modal_price"])

    if current is None or current <= 0:
        raise ValueError("Invalid historical modal price.")

    month = int(record["month"])
    weekday = int(record["day_of_week"])

    previous_gap = safe_number(
        record["days_since_previous_observation"]
    )

    if previous_gap is None:
        previous_gap = 31

    previous_gap = min(previous_gap, 365)

    features = {
        "year": float(record["year"]),

        "month_sin": math.sin(
            2 * math.pi * month / 12
        ),

        "month_cos": math.cos(
            2 * math.pi * month / 12
        ),

        "weekday_sin": math.sin(
            2 * math.pi * weekday / 7
        ),

        "weekday_cos": math.cos(
            2 * math.pi * weekday / 7
        ),

        "log_current_price": math.log(current),

        "observations_last_7": float(
            record["observations_last_7"]
        ),

        "observations_last_30": float(
            record["observations_last_30"]
        ),

        "days_since_previous_observation": previous_gap,
    }

    ratio_columns = [
        "lag_1",
        "lag_7",
        "lag_14",
        "lag_30",
        "rolling_mean_7",
        "rolling_mean_30",
        "rolling_std_7",
    ]

    for column in ratio_columns:
        value = safe_number(record.get(column))

        missing = value is None

        if missing:
            value = (
                0.0
                if column == "rolling_std_7"
                else current
            )

        features[f"{column}_ratio"] = value / current

        features[f"{column}_missing"] = (
            1.0 if missing else 0.0
        )

    missing_features = [
        column
        for column in feature_columns
        if column not in features
    ]

    if missing_features:
        raise ValueError(
            f"Missing model features: {missing_features}"
        )

    frame = pd.DataFrame(
        [features],
        columns=feature_columns,
        dtype=np.float32,
    )

    if not np.isfinite(frame.to_numpy()).all():
        raise ValueError(
            "Non-finite values detected in model features."
        )

    return frame


# ==========================================================
# RANDOM FOREST AND XGBOOST PREDICTION
# ==========================================================

def predict_machine_learning(
    record,
    model_name,
    horizon,
):
    artifact = load_market_model(
        model_name,
        horizon,
    )

    model = artifact["model"]

    features = prepare_model_features(
        record,
        artifact["feature_columns"],
    )

    log_ratio = float(
        model.predict(features)[0]
    )

    if not math.isfinite(log_ratio):
        raise ValueError(
            "Model returned an invalid prediction."
        )

    current = float(record["modal_price"])

    prediction = current * math.exp(log_ratio)

    if not math.isfinite(prediction) or prediction <= 0:
        raise ValueError(
            "Model returned an invalid price."
        )

    return float(prediction)


# ==========================================================
# HYBRID HISTORICAL FORECAST ENGINE
# ==========================================================

def predict_historical_market_prices(
    district,
    commodity_id,
    market_id,
    variety,
    grade,
    as_of_date=None,
):
    district = district.strip()
    commodity_id = commodity_id.strip()
    market_id = market_id.strip()
    variety = variety.strip()
    grade = grade.strip()

    if not district or not commodity_id or not market_id:
        raise ValueError(
            "District, commodity and market are required."
        )

    if as_of_date is not None:
        as_of_date = normalize_date(as_of_date)

    profiles = get_forecast_profiles(
        district,
        commodity_id,
        market_id,
        variety,
        grade,
    )

    profile_map = {
        int(profile["horizon_days"]): profile
        for profile in profiles
    }
        # Identify model-supported forecast horizons.

    supported_horizons = [
        horizon
        for horizon in SUPPORTED_HORIZONS
        if horizon in profile_map
        and profile_map[horizon][
            "historical_demo_eligible"
        ]
        and profile_map[horizon][
            "selected_model"
        ] in SUPPORTED_MODELS
    ]

    # Find one historical date shared by all
    # supported forecast horizons.

    common_origin = get_common_forecast_origin(
        district=district,
        commodity_id=commodity_id,
        market_id=market_id,
        variety=variety,
        grade=grade,
        horizons=supported_horizons,
        as_of_date=as_of_date,
    )

    forecasts = []

    for horizon in SUPPORTED_HORIZONS:

        profile = profile_map.get(horizon)

        if profile is None:
            forecasts.append({
                "horizon_days": horizon,
                "prediction_available": False,
                "reason": "No model profile available.",
            })
            continue

        if not profile["historical_demo_eligible"]:
            forecasts.append({
                "horizon_days": horizon,
                "prediction_available": False,
                "reason": (
                    "Insufficient historical model support."
                ),
            })
            continue

        selected_model = profile["selected_model"]

        if selected_model not in SUPPORTED_MODELS:
            forecasts.append({
                "horizon_days": horizon,
                "prediction_available": False,
                "reason": "Unsupported selected model.",
            })
            continue

            if common_origin is None:
                forecasts.append({
                "horizon_days": horizon,
                "prediction_available": False,
                "reason": (
                    "No common historical forecast "
                    "origin available."
                ),
            })
            continue

        record = get_historical_features(
            district=district,
            commodity_id=commodity_id,
            market_id=market_id,
            variety=variety,
            grade=grade,
            horizon=horizon,
            as_of_date=as_of_date,
            exact_origin_date=common_origin[
                "origin_date"
            ],
        )

        if record is None:
            forecasts.append({
                "horizon_days": horizon,
                "prediction_available": False,
                "reason": (
                    "No eligible historical test observation."
                ),
            })
            continue

        if selected_model == "WeightedAverage":
            predicted_price = predict_weighted_average(
                record
            )

        else:
            predicted_price = predict_machine_learning(
                record,
                selected_model,
                horizon,
            )

        origin_date = normalize_date(
            record["arrival_date"]
        )

        target_date = normalize_date(
            record["actual_target_date"]
        )

        if target_date != (
            origin_date + timedelta(days=horizon)
        ):
            raise ValueError(
                "Historical target date mismatch."
            )

        current_price = float(record["modal_price"])

        actual_price = float(
            record["actual_target_price"]
        )

        price_change = predicted_price - current_price

        price_change_pct = (
            price_change / current_price
        ) * 100

        absolute_error = abs(
            predicted_price - actual_price
        )

        absolute_percentage_error = (
            absolute_error / actual_price
        ) * 100

        if price_change_pct > 0:
            direction = "Increasing"

        elif price_change_pct < 0:
            direction = "Decreasing"

        else:
            direction = "Stable"

        forecasts.append({
            "horizon_days": horizon,
            "prediction_available": True,
            "selected_model": selected_model,
            "selection_reason": profile["selection_reason"],

            "forecast_origin_date": origin_date.isoformat(),
            "forecast_target_date": target_date.isoformat(),

            "historical_reference_price": round(
                current_price, 2
            ),

            "predicted_price": round(
                predicted_price, 2
            ),

            "actual_historical_price": round(
                actual_price, 2
            ),

            "predicted_price_change": round(
                price_change, 2
            ),

            "predicted_price_change_pct": round(
                price_change_pct, 4
            ),

            "predicted_direction": direction,

            "demonstration_error": {
                "absolute_error": round(
                    absolute_error, 4
                ),
                "absolute_percentage_error": round(
                    absolute_percentage_error, 4
                ),
            },

            "model_performance": {
                "training_samples": profile[
                    "training_samples"
                ],
                "validation_samples": profile[
                    "validation_samples"
                ],
                "test_samples": profile[
                    "test_samples"
                ],
                "test_mape_pct": safe_number(
                    profile["test_mape_pct"]
                ),
                "test_wape_pct": safe_number(
                    profile["test_wape_pct"]
                ),
                "direction_accuracy_pct": safe_number(
                    profile["direction_accuracy_pct"]
                ),
            },

            "historical_demo": True,
            "unit_verified": False,
            "production_approved": False,
            "profitability_eligible": False,
        })

    available_horizons = [
        forecast["horizon_days"]
        for forecast in forecasts
        if forecast["prediction_available"]
    ]

    return {
        "success": True,

        "selection": {
            "district": district,
            "commodity_id": commodity_id,
            "market_id": market_id,
            "variety": variety,
            "grade": grade,
        },

        "mode": "Historical forecast demonstration",

                "forecast_origin_strategy": (
            "Common historical origin"
        ),

        "common_origin_available": (
            common_origin is not None
        ),

        "common_forecast_origin_date": (
            common_origin["origin_date"].isoformat()
            if common_origin is not None
            else None
        ),

        "common_reference_price": (
            round(
                common_origin["reference_price"],
                2,
            )
            if common_origin is not None
            else None
        ),

        "model_supported_horizons": (
            supported_horizons
        ),
        "requested_as_of_date": (
            as_of_date.isoformat()
            if as_of_date is not None
            else None
        ),

        "model_profiles_found": len(profiles),

        "available_horizons": available_horizons,

        "total_predictions": len(available_horizons),

        "forecasts": forecasts,

        "price_currency": "Unverified",
        "price_unit": "Unknown",
        "unit_verified": False,

        "is_live_forecast": False,
        "production_approved": False,
        "profitability_eligible": False,

        "warnings": [
            "Predictions are historical demonstrations.",
            "All available forecasts use a common historical origin.",
            "Actual target prices are used only for evaluation.",
            "Price units and currency remain unverified.",
            "Historical model errors do not guarantee future accuracy.",
            "Independent model validation is pending.",
            "Do not use these predictions for selling decisions.",
        ],
    }

# ==========================================================
# COMMON FORECAST ORIGIN SELECTION
# ==========================================================

def get_common_forecast_origin(
    district,
    commodity_id,
    market_id,
    variety,
    grade,
    horizons,
    as_of_date=None,
):
    horizons = sorted(set(horizons))

    if not horizons:
        return None

    if any(
        horizon not in SUPPORTED_HORIZONS
        for horizon in horizons
    ):
        raise ValueError("Unsupported forecast horizon.")

    if not FEATURE_DATA_PATH.exists():
        raise FileNotFoundError(
            "Historical feature dataset not found."
        )

    sql = """
        SELECT
            arrival_date,
            modal_price
        FROM read_parquet(?)
        WHERE district_name = ?
          AND commodity_id = ?
          AND market_id = ?
          AND COALESCE(variety, '') = ?
          AND COALESCE(grade, '') = ?
          AND sufficient_recent_history = TRUE
          AND modal_price > 0
          AND isfinite(modal_price)
          AND arrival_date >= DATE '2025-01-01'
    """

    parameters = [
        str(FEATURE_DATA_PATH),
        district,
        commodity_id,
        market_id,
        variety,
        grade,
    ]

    # Require valid historical targets for every
    # supported forecast horizon.

    for horizon in horizons:
        sql += f"""
            AND eligible_{horizon} = TRUE
            AND target_{horizon} > 0
            AND isfinite(target_{horizon})
            AND target_date_{horizon}
                <= DATE '2026-04-20'
            AND target_date_{horizon}
                = arrival_date + {horizon}
        """

    if as_of_date is not None:
        sql += " AND arrival_date <= ?"
        parameters.append(
            normalize_date(as_of_date)
        )

    sql += """
        ORDER BY arrival_date DESC
        LIMIT 1
    """

    records = query_parquet(
        sql,
        parameters,
    )

    if not records:
        return None

    record = records[0]

    return {
        "origin_date": normalize_date(
            record["arrival_date"]
        ),
        "reference_price": float(
            record["modal_price"]
        ),
        "supported_horizons": horizons,
    }