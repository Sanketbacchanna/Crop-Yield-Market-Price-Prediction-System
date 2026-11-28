import sys
import math
from pathlib import Path

import duckdb  # pyright: ignore[reportMissingImports]


PROJECT_ROOT = Path(__file__).resolve().parent

sys.path.insert(
    0,
    str(PROJECT_ROOT / "backend"),
)

from app.ml.advanced_market_predictor import (  # pyright: ignore[reportMissingImports]
    predict_historical_market_prices,
)


HYBRID_DIR = (
    PROJECT_ROOT
    / "ml"
    / "market_price_artifacts"
    / "hybrid_engine"
)

TEST_CASES = [
    {
        "district": "Shivamogga",
        "commodity_id": "3:Rice",
        "market_id": "historical:Shivamogga:Shimoga",
        "variety": "Coarse",
        "grade": "FAQ",
    },
    {
        "district": "Udupi",
        "commodity_id": (
            "140:Arecanut (Betelnut/Supari)"
        ),
        "market_id": "historical:Udupi:Karkala",
        "variety": "New Variety",
        "grade": "FAQ",
    },
]

TOLERANCE = 0.01

passed = 0
failed = 0
skipped = 0

connection = duckdb.connect(database=":memory:")

connection.execute("SET memory_limit='512MB'")
connection.execute("SET threads=2")

print("=" * 70)
print("HYBRID MARKET PREDICTION PARITY VERIFICATION")
print("=" * 70)

try:
    for selection in TEST_CASES:

        print("\n" + "-" * 70)
        print("District:", selection["district"])
        print("Commodity:", selection["commodity_id"])
        print("Market:", selection["market_id"])
        print("-" * 70)

        result = predict_historical_market_prices(
            **selection
        )

        for forecast in result["forecasts"]:

            horizon = forecast["horizon_days"]

            print(f"\nHorizon: {horizon} days")

            if not forecast["prediction_available"]:
                print("SKIPPED: Prediction unavailable")
                skipped += 1
                continue

            parquet_path = (
                HYBRID_DIR
                / f"hybrid_test_predictions_{horizon}d.parquet"
            )

            if not parquet_path.exists():
                print("FAILED: Evaluation file missing")
                failed += 1
                continue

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
                print(
                    "FAILED: Expected exactly one "
                    "matching evaluation record"
                )
                print("Matching records:", len(rows))
                failed += 1
                continue

            (
                saved_prediction,
                saved_actual,
                saved_model,
                saved_target_date,
            ) = rows[0]

            backend_prediction = float(
                forecast["predicted_price"]
            )

            saved_prediction = float(
                saved_prediction
            )

            difference = abs(
                backend_prediction - saved_prediction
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
                forecast["selected_model"] == saved_model
            )

            target_matches = (
                str(saved_target_date)[:10]
                == forecast["forecast_target_date"]
            )

            print(
                "Selected model:",
                forecast["selected_model"],
            )

            print(
                "Origin date:",
                forecast["forecast_origin_date"],
            )

            print(
                "Backend prediction:",
                backend_prediction,
            )

            print(
                "Saved evaluation prediction:",
                round(saved_prediction, 6),
            )

            print(
                "Absolute difference:",
                round(difference, 6),
            )

            print("Actual price matches:", actual_matches)
            print("Model matches:", model_matches)
            print("Target date matches:", target_matches)

            if (
                prediction_matches
                and actual_matches
                and model_matches
                and target_matches
            ):
                print("STATUS: PASSED")
                passed += 1

            else:
                print("STATUS: FAILED")
                failed += 1

finally:
    connection.close()


print("\n" + "=" * 70)
print("PARITY VERIFICATION SUMMARY")
print("=" * 70)

print("Passed:", passed)
print("Failed:", failed)
print("Skipped:", skipped)

if failed == 0 and passed > 0:
    print("\nALL EXECUTED PARITY CHECKS PASSED")
else:
    print("\nPARITY VERIFICATION REQUIRES REVIEW")
    sys.exit(1)

print("=" * 70)