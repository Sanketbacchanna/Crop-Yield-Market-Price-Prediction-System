
from pathlib import Path
from difflib import SequenceMatcher
import re

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

AUDIT_DIR = (
    PROJECT_ROOT / "ml" / "market_price_audit"
)

DATASETS_DIR = (
    PROJECT_ROOT / "ml" / "datasets"
)


# =============================================
# LOAD EXISTING DATA
# =============================================

location_mapping = pd.read_csv(
    AUDIT_DIR / "mandi_location_mapping.csv"
)

commodity_mapping = pd.read_csv(
    AUDIT_DIR / "mandi_commodity_mapping.csv",
    dtype={"original_commodity_code": str}
)

daily = pd.read_csv(
    DATASETS_DIR /
    "karnataka_daily_mandi_normalized.csv"
)

unmapped_markets = pd.read_csv(
    AUDIT_DIR /
    "daily_mandi_unmapped_markets.csv"
)

unmapped_commodities = pd.read_csv(
    AUDIT_DIR /
    "daily_mandi_unmapped_commodities.csv"
)


# =============================================
# NORMALIZATION HELPERS
# =============================================

def normalize_text(value):

    value = str(value).strip().casefold()

    return re.sub(
        r"[^a-z0-9]",
        "",
        value
    )


def normalize_market(value):

    value = str(value).strip().casefold()

    value = re.sub(
        r"^apmc\s+|\s+apmc$",
        "",
        value
    )

    return normalize_text(value)


def similarity(first, second):

    return round(
        SequenceMatcher(
            None,
            first,
            second
        ).ratio() * 100,
        2
    )


print("=" * 75)
print("DAILY MANDI ALIAS RESOLUTION AUDIT")
print("=" * 75)


# =============================================
# MARKET MATCHING
# =============================================

market_candidates = []

unique_markets = unmapped_markets[
    [
        "district_name",
        "original_market"
    ]
].drop_duplicates()


for row in unique_markets.itertuples(index=False):

    district = row.district_name

    original_market = row.original_market

    target = normalize_market(
        original_market
    )

    candidates = location_mapping[
        location_mapping["district_name"]
        == district
    ].copy()

    print("\n" + "-" * 75)

    print("District:", district)

    print("Unmapped market:", original_market)

    if candidates.empty:

        print("No historical markets found.")

        continue

    candidates["similarity_score"] = (

        candidates.apply(

            lambda item: max(

                similarity(
                    target,
                    normalize_market(
                        item["original_market"]
                    )
                ),

                similarity(
                    target,
                    normalize_market(
                        item["market_name"]
                    )
                )

            ),

            axis=1

        )

    )

    candidates = candidates.sort_values(
        "similarity_score",
        ascending=False
    )

    candidates = candidates.drop_duplicates(
        subset=["market_name"]
    ).head(5)

    print(

        candidates[
            [
                "original_market",
                "market_name",
                "total_records",
                "similarity_score"
            ]
        ].to_string(index=False)

    )

    for candidate in candidates.itertuples(
        index=False
    ):

        market_candidates.append({

            "district_name": district,

            "daily_market": original_market,

            "historical_market":
                candidate.original_market,

            "proposed_market":
                candidate.market_name,

            "historical_records":
                candidate.total_records,

            "similarity_score":
                candidate.similarity_score,

            "source_verified": False,

            "mapping_status":
                "Candidate - review required"

        })


# =============================================
# COMMODITY MATCHING
# =============================================

commodity_candidates = []

unique_commodities = (
    unmapped_commodities["original_commodity"]
    .drop_duplicates()
)


# Explicit proposed matches.
# Whole pulses and processed dal remain separate.

PROPOSED_COMMODITIES = {

    "Red gram/Arhar/Tur(whole)":
        "Arhar (Tur/Red Gram)(Whole)",

    "Red gram split/Arhar dal/Tur dal":
        "Arhar Dal (Tur Dal)"

}


print("\n" + "=" * 75)
print("COMMODITY ALIAS CANDIDATES")
print("=" * 75)


for name in unique_commodities:

    proposed_name = PROPOSED_COMMODITIES.get(
        name
    )

    print("\nDaily commodity:", name)

    if not proposed_name:

        print("No proposed mapping available.")

        continue

    candidates = commodity_mapping[

        commodity_mapping["original_commodity"]
        .apply(normalize_text)

        == normalize_text(proposed_name)

    ].copy()

    if candidates.empty:

        print("Historical identity not found.")

        continue

    print(

        candidates[
            [
                "commodity_id",
                "original_commodity",
                "display_name",
                "total_records"
            ]
        ].to_string(index=False)

    )

    for candidate in candidates.itertuples(
        index=False
    ):

        commodity_candidates.append({

            "daily_commodity": name,

            "commodity_id":
                candidate.commodity_id,

            "historical_commodity":
                candidate.original_commodity,

            "standard_commodity":
                candidate.standard_commodity,

            "display_name":
                candidate.display_name,

            "historical_records":
                candidate.total_records,

            "source_verified": False,

            "mapping_status":
                "Candidate - review required"

        })


# =============================================
# SAVE CANDIDATE REPORTS
# =============================================

market_report = pd.DataFrame(
    market_candidates
)

commodity_report = pd.DataFrame(
    commodity_candidates
)

market_report.to_csv(

    AUDIT_DIR /
    "daily_market_alias_candidates.csv",

    index=False

)

commodity_report.to_csv(

    AUDIT_DIR /
    "daily_commodity_alias_candidates.csv",

    index=False

)


# =============================================
# MISSING DISTRICT COVERAGE
# =============================================

yield_data = pd.read_csv(

    DATASETS_DIR /
    "karnataka_yield_advanced_cleaned.csv",

    usecols=["district_name"]

)

all_districts = set(
    yield_data["district_name"].dropna().unique()
)

daily_districts = set(
    daily["district_name"].dropna().unique()
)

missing_districts = sorted(
    all_districts - daily_districts
)

missing_report = pd.DataFrame({

    "district_name": missing_districts,

    "status": "No observations in these snapshots"

})

missing_report.to_csv(

    AUDIT_DIR /
    "daily_mandi_missing_districts.csv",

    index=False

)


print("\n" + "=" * 75)
print("DISTRICTS WITHOUT DAILY OBSERVATIONS")
print("=" * 75)

print(
    missing_report.to_string(index=False)
)


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL ALIAS RESOLUTION SUMMARY")
print("=" * 75)

print(
    "Daily records:",
    len(daily)
)

print(
    "Unmapped market names:",
    len(unique_markets)
)

print(
    "Unmapped market records:",
    len(unmapped_markets)
)

print(
    "Market candidates generated:",
    len(market_report)
)

print(
    "Unmapped commodity names:",
    len(unique_commodities)
)

print(
    "Unmapped commodity records:",
    len(unmapped_commodities)
)

print(
    "Commodity candidates generated:",
    len(commodity_report)
)

print(
    "Districts with observations:",
    len(daily_districts)
)

print(
    "Districts without observations:",
    len(missing_districts)
)

print("Mappings automatically applied: 0")

print("Records deleted: 0")

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("DAILY MANDI ALIAS AUDIT COMPLETED")
print("=" * 75)
