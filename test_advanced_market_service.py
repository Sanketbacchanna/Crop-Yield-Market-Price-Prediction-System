
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent

sys.path.insert(0, str(ROOT / "backend"))

from app.database import SessionLocal  # pyright: ignore[reportMissingImports]

from app.services.advanced_market_service import (  # pyright: ignore[reportMissingImports]
    get_market_districts,
    get_market_commodities,
    get_available_markets,
    get_latest_market_prices,
    get_historical_market_prices,
    get_market_data_coverage
)


print("=" * 70)
print("ADVANCED MARKET PRICE SERVICE TEST")
print("=" * 70)


# TEST 1: ALL DISTRICTS

districts = get_market_districts()

print("\nTEST 1: DISTRICTS")
print("Total districts:", districts["total_districts"])
print(districts["districts"])


# TEST 2: COMMODITIES

district = "Chamarajanagar"

commodities = get_market_commodities(district)

print("\nTEST 2: COMMODITIES")
print("District:", district)
print("Total commodities:", commodities["total_commodities"])

for item in commodities["commodities"][:5]:
    print(item["commodity_id"], item["display_name"])


# TEST 3: MARKETS

markets = get_available_markets(
    district=district,
    commodity_id="35:Brinjal"
)

print("\nTEST 3: MARKETS")
print("Total markets:", markets["total_markets"])

for item in markets["markets"][:5]:
    print(item)


# TEST 4: LATEST DATABASE PRICES

db = SessionLocal()

try:

    latest = get_latest_market_prices(
        db=db,
        district=district,
        commodity_id="35:Brinjal",
        page=1,
        limit=5
    )

    print("\nTEST 4: LATEST MARKET PRICES")
    print("Latest date:", latest["latest_date"])
    print("Total records:", latest["total_records"])
    print("Freshness:", latest["freshness"])

    for item in latest["records"]:
        print(item)

finally:
    db.close()


# TEST 5: HISTORICAL PRICES

history = get_historical_market_prices(
    district=district,
    commodity_id="35:Brinjal",
    page=1,
    limit=5
)

print("\nTEST 5: HISTORICAL MARKET PRICES")
print("Total records:", history["total_records"])

for item in history["records"]:
    print(item)


# TEST 6: OVERALL COVERAGE

coverage = get_market_data_coverage()

print("\nTEST 6: DATA COVERAGE")

for key, value in coverage["summary"].items():
    print(key, ":", value)


print("\n" + "=" * 70)
print("ALL SERVICE TESTS COMPLETED")
print("=" * 70)
