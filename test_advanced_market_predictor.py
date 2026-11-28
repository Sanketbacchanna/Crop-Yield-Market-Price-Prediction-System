import json
import sys
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent

sys.path.insert(
    0,
    str(PROJECT_ROOT / "backend"),
)

import importlib


predict_historical_market_prices = importlib.import_module(
    "app.ml.advanced_market_predictor"
).predict_historical_market_prices


print("=" * 70)
print("ADVANCED HYBRID MARKET PRICE PREDICTION TEST")
print("=" * 70)


print("\nTEST 1: SUPPORTED HISTORICAL FORECAST")
print("-" * 70)

result = predict_historical_market_prices(
    district="Shivamogga",
    commodity_id="3:Rice",
    market_id="historical:Shivamogga:Shimoga",
    variety="Coarse",
    grade="FAQ",
)

print(json.dumps(
    result,
    indent=2,
    default=str,
    allow_nan=False,
))

assert result["total_predictions"] == 3
assert result["is_live_forecast"] is False
assert result["production_approved"] is False

print("\nTEST 1 PASSED")


print("\nTEST 2: UNSUPPORTED HISTORICAL FORECAST")
print("-" * 70)

unsupported = predict_historical_market_prices(
    district="Bengaluru Urban",
    commodity_id="23:Onion",
    market_id="historical:Bengaluru Urban:Bengaluru",
    variety="Beelary-Red",
    grade="Large",
)

print(json.dumps(
    unsupported,
    indent=2,
    default=str,
    allow_nan=False,
))

assert unsupported["total_predictions"] == 0

print("\nTEST 2 PASSED")


print("\n" + "=" * 70)
print("ALL PREDICTION ENGINE TESTS PASSED")
print("=" * 70)