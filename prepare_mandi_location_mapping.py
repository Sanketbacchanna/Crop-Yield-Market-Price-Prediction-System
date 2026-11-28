
from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

AUDIT_DIR = (
    PROJECT_ROOT / "ml" / "market_price_audit"
)

MARKET_PATH = (
    AUDIT_DIR / "market_location_audit.csv"
)

YIELD_PATH = (
    PROJECT_ROOT
    / "ml"
    / "datasets"
    / "karnataka_yield_advanced_cleaned.csv"
)


# =============================================
# STANDARD DISTRICT ALIASES
# =============================================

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


# =============================================
# MARKET-LEVEL DISTRICT MAPPING
# =============================================

MARKET_DISTRICT_MAPPING = {

    # Bengaluru Urban

    ("Bangalore", "Bangalore"):
        "Bengaluru Urban",

    ("Bangalore", "Binny Mill (F&V), Bangalore"):
        "Bengaluru Urban",

    # Bengaluru Rural

    ("Bangalore", "Doddaballa Pur"):
        "Bengaluru Rural",

    ("Bangalore", "Hoskote"):
        "Bengaluru Rural",

    # Ramanagara

    ("Bangalore", "Channapatana"):
        "Ramanagara",

    ("Bangalore", "Kanakapura"):
        "Ramanagara",

    ("Bangalore", "Ramanagara"):
        "Ramanagara",

    # Chikkaballapur

    ("Kolar", "Bhagepalli"):
        "Chikkaballapur",

    ("Kolar", "Chickkaballapura"):
        "Chikkaballapur",

    ("Kolar", "Chintamani"):
        "Chikkaballapur",

    ("Kolar", "Gowribidanoor"):
        "Chikkaballapur",

    # Vijayanagara

    ("Bellary", "H.B. Halli"):
        "Vijayanagara",

    ("Bellary", "Hoovinahadagali"):
        "Vijayanagara",

    ("Bellary", "Hospet"):
        "Vijayanagara",

    ("Bellary", "Kottur"):
        "Vijayanagara",
}


# =============================================
# STANDARD MARKET DISPLAY NAMES
# =============================================

MARKET_ALIASES = {
    "Bangalore": "Bengaluru",
    "Binny Mill (F&V), Bangalore":
        "Binny Mill (F&V), Bengaluru",
    "Doddaballa Pur": "Doddaballapur",
    "Channapatana": "Channapatna",
    "Bhagepalli": "Bagepalli",
    "Chickkaballapura": "Chikkaballapur",
    "Gowribidanoor": "Gauribidanur",
    "Bellary": "Ballari",
    "Hospet": "Hosapete",
    "H.B. Halli": "Hagaribommanahalli",
    "Hoovinahadagali": "Hoovina Hadagali",
    "Mulabagilu": "Mulbagal",
    "Srinivasapur": "Srinivaspur",
}


def normalize_market_name(market):

    market = str(market).strip()

    if market.upper().endswith(" APMC"):
        market = market[:-5].strip()

    return market


def resolve_district(original_district, base_market):

    key = (
        original_district,
        base_market
    )

    if key in MARKET_DISTRICT_MAPPING:

        return (
            MARKET_DISTRICT_MAPPING[key],
            "Proposed market-level mapping"
        )

    if original_district == "Bangalore":

        return (
            None,
            "Unresolved market location"
        )

    return (
        DISTRICT_ALIASES.get(
            original_district,
            original_district
        ),
        "Proposed district alias"
    )


print("=" * 75)
print("KARNATAKA MANDI LOCATION MAPPING")
print("=" * 75)


# =============================================
# LOAD DATASETS
# =============================================

markets = pd.read_csv(MARKET_PATH)

yield_df = pd.read_csv(
    YIELD_PATH,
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

print(
    "Original market labels:",
    len(markets)
)

print(
    "Original historical records:",
    f"{markets['total_records'].sum():,}"
)


# =============================================
# CREATE LOCATION MAPPING
# =============================================

mapping_rows = []

for row in markets.itertuples(index=False):

    original_district = str(
        row.original_district
    ).strip()

    original_market = str(
        row.market
    ).strip()

    base_market = normalize_market_name(
        original_market
    )

    district, mapping_method = resolve_district(
        original_district,
        base_market
    )

    standard_market = MARKET_ALIASES.get(
        base_market,
        base_market
    )

    if district not in standard_districts:

        mapping_status = "Unresolved"

    else:

        mapping_status = "Proposed"

    mapping_rows.append({

        "original_district": original_district,

        "original_market": original_market,

        "base_market": base_market,

        "district_name": district,

        "market_name": standard_market,

        "total_records": row.total_records,

        "first_arrival_date":
            row.first_arrival_date,

        "latest_arrival_date":
            row.latest_arrival_date,

        "mapping_method": mapping_method,

        "mapping_status": mapping_status,

        "source_verified": False,

    })


mapping = pd.DataFrame(mapping_rows)


# =============================================
# VALIDATE MAPPING
# =============================================

duplicate_keys = mapping.duplicated(
    subset=[
        "original_district",
        "original_market"
    ]
).sum()

if duplicate_keys:

    raise ValueError(
        "Duplicate original market mapping keys found."
    )

if (
    mapping["total_records"].sum()
    != markets["total_records"].sum()
):

    raise ValueError(
        "Historical record counts do not match."
    )


matched = mapping[
    mapping["mapping_status"] == "Proposed"
].copy()

unresolved = mapping[
    mapping["mapping_status"] == "Unresolved"
].copy()


# =============================================
# DISTRICT COVERAGE REPORT
# =============================================

district_summary = (
    matched.groupby("district_name")
    .agg(
        total_records=("total_records", "sum"),
        original_market_labels=(
            "original_market", "size"
        ),
        proposed_unique_markets=(
            "market_name", "nunique"
        ),
        first_arrival_date=(
            "first_arrival_date", "min"
        ),
        latest_arrival_date=(
            "latest_arrival_date", "max"
        ),
    )
    .reset_index()
    .sort_values("district_name")
)

print("\n" + "=" * 75)
print("PROPOSED DISTRICT COVERAGE")
print("=" * 75)

print(
    district_summary.to_string(index=False)
)


# =============================================
# RECOVERED DISTRICTS
# =============================================

recovered_districts = [
    "Bengaluru Urban",
    "Bengaluru Rural",
    "Ramanagara",
    "Chikkaballapur",
    "Vijayanagara",
]

print("\n" + "=" * 75)
print("NEWLY MAPPED DISTRICTS")
print("=" * 75)

print(
    district_summary[
        district_summary["district_name"].isin(
            recovered_districts
        )
    ].to_string(index=False)
)


# =============================================
# MARKET ALIAS REVIEW
# =============================================

alias_review = (
    matched.groupby(
        ["district_name", "market_name"]
    )
    .agg(
        original_labels=(
            "original_market",
            lambda values: " | ".join(
                sorted(set(values))
            )
        ),
        label_count=(
            "original_market", "size"
        ),
        total_records=(
            "total_records", "sum"
        )
    )
    .reset_index()
)

alias_review = alias_review[
    alias_review["label_count"] > 1
]


# =============================================
# MISSING DISTRICTS
# =============================================

covered_districts = set(
    matched["district_name"].unique()
)

missing_districts = sorted(
    standard_districts - covered_districts
)

print("\n" + "=" * 75)
print("FINAL LOCATION MAPPING SUMMARY")
print("=" * 75)

print(
    "Original market labels:",
    len(mapping)
)

print(
    "Proposed mapped market labels:",
    len(matched)
)

print(
    "Unresolved market labels:",
    len(unresolved)
)

print(
    "Proposed district coverage:",
    f"{len(covered_districts)}/"
    f"{len(standard_districts)}"
)

print(
    "Proposed unique district-market pairs:",
    len(
        matched[
            ["district_name", "market_name"]
        ].drop_duplicates()
    )
)

print(
    "Proposed market alias groups:",
    len(alias_review)
)

print(
    "Mapped historical records:",
    f"{matched['total_records'].sum():,}"
)

print(
    "Unresolved historical records:",
    f"{unresolved['total_records'].sum():,}"
)

print(
    "Duplicate mapping keys:",
    duplicate_keys
)

print(
    "Missing districts:",
    missing_districts
)

print(
    "Independently verified mappings:",
    int(mapping["source_verified"].sum())
)


# =============================================
# SAVE MAPPING REPORTS
# =============================================

mapping.to_csv(
    AUDIT_DIR / "mandi_location_mapping.csv",
    index=False
)

district_summary.to_csv(
    AUDIT_DIR / "normalized_district_coverage.csv",
    index=False
)

unresolved.to_csv(
    AUDIT_DIR / "unresolved_market_locations.csv",
    index=False
)

alias_review.to_csv(
    AUDIT_DIR / "market_alias_review.csv",
    index=False
)

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("LOCATION MAPPING COMPLETED")
print("=" * 75)
