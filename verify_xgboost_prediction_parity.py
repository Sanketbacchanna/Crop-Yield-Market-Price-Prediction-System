import sys
import math
from pathlib import Path

import duckdb
import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

sys.path.insert(
    0,
    str(PROJECT_ROOT / "backend"),
)

from app.ml.advanced_market_predictor import (  # pyright: ignore[reportMissingImports]
    predict_historical_market_prices,
)


ARTIFACT_DIR = (
    PROJECT_ROOT
    / "ml"
    / "market_price_artifacts"
)

REGISTRY_PATH = (
    ARTIFACT_DIR
    / "deployment_registry"
    / "mandi_deployment_registry.csv"
)

HYBRID_DIR = ARTIFACT_DIR / "hybrid_engine"

HORIZONS = (7, 15, 30)
TOLERANCE = 0.01


registry = pd.read_csv(REGISTRY_PATH)

eligible = registry[
    (registry["selected_model"] == "XGBoost")
    & (registry["historical_demo_eligible"] == True)
].copy()


connection = duckdb.connect(database=":memory:")

connection.execute("SET memory_limit='512MB'")
connection.execute("SET threads=2")

passed = 0
failed = 0
verified_horizons = []


print("=" * 70)
print("XGBOOST PREDICTION PARITY VERIFICATION")
print("=" * 70)

print("Eligible XGBoost profiles:", len(eligible))


try:

    for horizon in HORIZONS:

        print("\n" + "=" * 70)
        print(f"TESTING {horizon}-DAY XGBOOST MODEL")
        print("=" * 70)

        candidates = eligible[
            eligible["horizon_days"] == horizon
        ].sort_values(
            "test_samples",
            ascending=False,
        )

        verified = False

        for _, profile in candidates.iterrows():

            selection = {
                "district": profile["district_name"],
                "commodity_id": profile["commodity_id"],
                "market_id": profile["market_id"],
                "variety": (
                    ""
                    if pd.isna(profile["variety"])
                    else str(profile["variety"])
                ),
                "grade": (
                    ""
                    if pd.isna(profile["grade"])
                    else str(profile["grade"])
                ),
            }

            result = predict_historical_market_prices(
                **selection
            )

            forecast = next(
                (
                    item
                    for item in result["forecasts"]
                    if item["horizon_days"] == horizon
                ),
                None,
            )

            if (
                forecast is None
                or not forecast["prediction_available"]
                or forecast["selected_model"] != "XGBoost"
            ):
                continue

            print("District:", selection["district"])
            print("Commodity:", selection["commodity_id"])
            print("Market:", selection["market_id"])
            print("Variety:", selection["variety"])
            print("Grade:", selection["grade"])

            parquet_path = (
                HYBRID_DIR
                / f"hybrid_test_predictions_{horizon}d.parquet"
            )

            rows = connection.execute(
                """
                SELECT
                    Hybrid,
                    actual_price,
                    selected_model,
                    forecast_target_date
                FROM read_parquet(?)
                WHERE district_name = ?
                  AND commodity_id = ?
                  AND market_id = ?
                  AND COALESCE(variety, '') = ?
                  AND COALESCE(grade, '') = ?
                  AND CAST(arrival_date AS DATE)
                      = CAST(? AS DATE)
                """,
                [
                    str(parquet_path),
                    selection["district"],
                    selection["commodity_id"],
                    selection["market_id"],
                    selection["variety"],
                    selection["grade"],
                    forecast["forecast_origin_date"],
                ],
            ).fetchall()

            if len(rows) != 1:
                print("FAILED: Evaluation record mismatch")
                failed += 1
                break

            (
                saved_prediction,
                saved_actual,
                saved_model,
                saved_target_date,
            ) = rows[0]

            backend_prediction = float(
                forecast["predicted_price"]
            )

            difference = abs(
                backend_prediction
                - float(saved_prediction)
            )

            prediction_matches = (
                math.isfinite(difference)
                and difference <= TOLERANCE
            )

            actual_matches = math.isclose(
                float(forecast["actual_historical_price"]),
                float(saved_actual),
                rel_tol=0,
                abs_tol=TOLERANCE,
            )

            model_matches = (
                saved_model == "XGBoost"
            )

            target_matches = (
                str(saved_target_date)[:10]
                == forecast["forecast_target_date"]
            )

            common_origin_matches = (
                forecast["forecast_origin_date"]
                == result["common_forecast_origin_date"]
            )

            production_disabled = (
                result["production_approved"] is False
                and result["is_live_forecast"] is False
            )

            print("\nSelected model: XGBoost")

            print(
                "Common origin:",
                result["common_forecast_origin_date"],
            )

            print(
                "Target date:",
                forecast["forecast_target_date"],
            )

            print(
                "Reference price:",
                forecast["historical_reference_price"],
            )

            print(
                "Backend prediction:",
                backend_prediction,
            )

            print(
                "Saved prediction:",
                round(float(saved_prediction), 6),
            )

            print(
                "Actual price:",
                saved_actual,
            )

            print(
                "Absolute difference:",
                round(difference, 6),
            )

            print(
                "Prediction matches:",
                prediction_matches,
            )

            print(
                "Actual price matches:",
                actual_matches,
            )

            print(
                "Model matches:",
                model_matches,
            )

            print(
                "Target date matches:",
                target_matches,
            )

            print(
                "Common origin matches:",
                common_origin_matches,
            )

            print(
                "Production disabled:",
                production_disabled,
            )

            if all([
                prediction_matches,
                actual_matches,
                model_matches,
                target_matches,
                common_origin_matches,
                production_disabled,
            ]):

                print("\nSTATUS: PASSED")

                passed += 1
                verified = True

                verified_horizons.append(horizon)

            else:

                print("\nSTATUS: FAILED")
                failed += 1

            break

        else:
            print(
                "FAILED: No eligible common-origin "
                "XGBoost prediction found."
            )

            failed += 1

finally:

    connection.close()


print("\n" + "=" * 70)
print("XGBOOST VERIFICATION SUMMARY")
print("=" * 70)

print("Passed:", passed)
print("Failed:", failed)
print("Verified horizons:", verified_horizons)

if failed == 0 and passed == 3:

    print("\nALL XGBOOST PARITY CHECKS PASSED")

else:

    print("\nXGBOOST VERIFICATION REQUIRES REVIEW")
    sys.exit(1)

print("=" * 70)