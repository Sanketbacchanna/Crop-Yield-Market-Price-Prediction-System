
from pathlib import Path
from collections import Counter

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

DATASET_PATH = (
    PROJECT_ROOT / "karnataka_historical_mandi_prices.csv"
)

YIELD_DATASET_PATH = (
    PROJECT_ROOT
    / "ml"
    / "datasets"
    / "karnataka_yield_advanced_cleaned.csv"
)

OUTPUT_DIR = (
    PROJECT_ROOT / "ml" / "market_price_audit"
)

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


DISTRICT_ALIASES = {
    "Bagalkot": "Bagalkot",
    "Belgaum": "Belagavi",
    "Bellary": "Ballari",
    "Bijapur": "Vijayapura",
    "Chamrajnagar": "Chamarajanagar",
    "Chikmagalur": "Chikkamagaluru",
    "Davangere": "Davanagere",
    "Kalburgi": "Kalaburagi",
    "Karwar (Uttar Kannad)": "Uttara Kannada",
    "Madikeri (Kodagu)": "Kodagu",
    "Mangalore (Dakshin Kannad)": "Dakshina Kannada",
    "Mysore": "Mysuru",
    "Shimoga": "Shivamogga",
    "Tumkur": "Tumakuru",
    "Yadgiri": "Yadgir",
}


district_counts = Counter()
market_counts = Counter()

market_first_dates = {}
market_latest_dates = {}

total_records = 0


print("=" * 75)
print("KARNATAKA MANDI DISTRICT AND MARKET AUDIT")
print("=" * 75)


# ============================================
# LOAD STANDARD DISTRICT NAMES
# ============================================

yield_df = pd.read_csv(
    YIELD_DATASET_PATH,
    usecols=["district_name"]
)

standard_districts = set(
    yield_df["district_name"]
    .dropna()
    .str.strip()
    .unique()
)

print(
    "\nStandard project districts:",
    len(standard_districts)
)


# ============================================
# PROCESS HISTORICAL MANDI DATA
# ============================================

for index, chunk in enumerate(
    pd.read_csv(
        DATASET_PATH,
        usecols=[
            "District",
            "Market",
            "Arrival_Date"
        ],
        chunksize=100000
    ),
    start=1
):

    total_records += len(chunk)

    chunk["District"] = (
        chunk["District"].str.strip()
    )

    chunk["Market"] = (
        chunk["Market"].str.strip()
    )

    chunk["Arrival_Date"] = pd.to_datetime(
        chunk["Arrival_Date"],
        format="%Y-%m-%d",
        errors="coerce"
    )

    district_counts.update(
        chunk["District"]
    )

    grouped = chunk.groupby(
        ["District", "Market"]
    )["Arrival_Date"].agg(
        ["size", "min", "max"]
    )

    for key, row in grouped.iterrows():

        market_counts[key] += int(row["size"])

        first_date = row["min"]
        latest_date = row["max"]

        if key not in market_first_dates:
            market_first_dates[key] = first_date
        else:
            market_first_dates[key] = min(
                market_first_dates[key],
                first_date
            )

        if key not in market_latest_dates:
            market_latest_dates[key] = latest_date
        else:
            market_latest_dates[key] = max(
                market_latest_dates[key],
                latest_date
            )

    print(
        f"Chunk {index:03d} completed | "
        f"Records: {total_records:,}"
    )


# ============================================
# DISTRICT NORMALIZATION AUDIT
# ============================================

normalized_districts = set()

district_rows = []

for district, count in sorted(
    district_counts.items()
):

    if district == "Bangalore":

        normalized = "Unresolved Bangalore"

        status = "Market-level verification required"

    else:

        normalized = DISTRICT_ALIASES.get(
            district,
            district
        )

        if normalized in standard_districts:

            status = "Name matched"

            normalized_districts.add(
                normalized
            )

        else:

            status = "Unmatched district name"

    district_rows.append({
        "original_district": district,
        "proposed_district": normalized,
        "total_records": count,
        "status": status
    })


district_report = pd.DataFrame(
    district_rows
)


# ============================================
# IDENTIFY UNMATCHED DISTRICTS
# ============================================

missing_districts = sorted(
    standard_districts - normalized_districts
)


print("\n" + "=" * 75)
print("DISTRICT NORMALIZATION REPORT")
print("=" * 75)

print(
    district_report.to_string(index=False)
)

print(
    "\nMatched district names:",
    len(normalized_districts)
)

print(
    "Unmatched standard districts:",
    len(missing_districts)
)

for district in missing_districts:
    print("-", district)


# ============================================
# CREATE MARKET-LEVEL REPORT
# ============================================

market_rows = []

for key, count in sorted(
    market_counts.items()
):

    district, market = key

    market_rows.append({
        "original_district": district,
        "market": market,
        "total_records": count,
        "first_arrival_date":
            market_first_dates[key],
        "latest_arrival_date":
            market_latest_dates[key]
    })


market_report = pd.DataFrame(
    market_rows
)


# ============================================
# INSPECT HISTORICAL PARENT DISTRICTS
# ============================================

districts_to_inspect = [
    "Bangalore",
    "Kolar",
    "Bellary"
]

for district in districts_to_inspect:

    print("\n" + "=" * 75)

    print(
        f"MARKETS UNDER HISTORICAL DISTRICT: "
        f"{district.upper()}"
    )

    print("=" * 75)

    subset = market_report[
        market_report["original_district"]
        == district
    ]

    print(
        "Total markets:",
        len(subset)
    )

    print(
        subset.to_string(index=False)
    )


# ============================================
# SAVE REPORTS
# ============================================

district_report.to_csv(
    OUTPUT_DIR / "district_normalization.csv",
    index=False
)

market_report.to_csv(
    OUTPUT_DIR / "market_location_audit.csv",
    index=False
)

pd.DataFrame({
    "unmatched_district": missing_districts
}).to_csv(
    OUTPUT_DIR / "missing_districts.csv",
    index=False
)

market_report[
    market_report["original_district"].isin(
        districts_to_inspect
    )
].to_csv(
    OUTPUT_DIR / "markets_requiring_verification.csv",
    index=False
)


print("\n" + "=" * 75)
print("FINAL DISTRICT AUDIT SUMMARY")
print("=" * 75)

print(f"Total records: {total_records:,}")

print(
    "Original district labels:",
    len(district_counts)
)

print(
    "Matched district names:",
    len(normalized_districts)
)

print(
    "Unmatched standard districts:",
    len(missing_districts)
)

print(
    "Total district-market pairs:",
    len(market_report)
)

print("\nReports saved to:")
print(OUTPUT_DIR.resolve())

print("\nDISTRICT AND MARKET AUDIT COMPLETED")
