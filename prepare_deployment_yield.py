import json
import joblib
import numpy as np
import pandas as pd

from pathlib import Path


# =====================================================
# CONFIGURATION
# =====================================================

ROOT = Path(__file__).resolve().parent

SOURCE = (
    ROOT / "ml" / "datasets"
    / "karnataka_yield_advanced_cleaned.csv"
)

OUTPUT = ROOT / "ml" / "deployment_artifacts"

OUTPUT.mkdir(parents=True, exist_ok=True)

TARGET = "yield_tonnes_per_hectare"

KEYS = [
    "district_name",
    "crop_name",
    "season"
]

RECENT_YEARS = 5

RESTRICTED_CROPS = {
    "Arecanut": "Production definition requires verification.",
    "Arcanut (Processed)": "Processing definition requires verification.",
    "Atcanut (Raw)": "Insufficient historical years.",
    "Cashewnut": "Inconsistent historical production values.",
    "Cashewnut Processed": "Insufficient historical years.",
    "Cashewnut Raw": "Insufficient historical years.",
    "Mesta": "Recent zero-yield records require verification."
}


# =====================================================
# LOAD DATASET
# =====================================================

df = pd.read_csv(SOURCE)

print("=" * 75)
print("FINAL DEPLOYMENT YIELD MODEL PREPARATION")
print("=" * 75)

print("\nOriginal records:", len(df))
print("Original districts:", df["district_name"].nunique())
print("Original crop categories:", df["crop_name"].nunique())

all_districts = sorted(
    df["district_name"].unique().tolist()
)

all_crops = sorted(
    df["crop_name"].unique().tolist()
)

latest_year = int(df["year_start"].max())

recent_start = latest_year - RECENT_YEARS + 1


# =====================================================
# VALIDATE DATA
# =====================================================

df[TARGET] = pd.to_numeric(
    df[TARGET],
    errors="coerce"
)

valid_mask = (
    np.isfinite(df[TARGET])
    & (df[TARGET] >= 0)
)

invalid = df[~valid_mask].copy()

df = df[valid_mask].copy()

duplicates = df.duplicated(
    subset=KEYS + ["year_start"]
).sum()

if duplicates > 0:
    raise ValueError(
        "Duplicate agricultural records detected."
    )

print("\nInvalid records:", len(invalid))
print("Duplicate agricultural keys:", duplicates)


# =====================================================
# RESTRICT UNVERIFIED CROPS
# =====================================================

restricted = df[
    df["crop_name"].isin(RESTRICTED_CROPS)
].copy()

restricted["restriction_reason"] = (
    restricted["crop_name"].map(RESTRICTED_CROPS)
)

deployment = df[
    ~df["crop_name"].isin(RESTRICTED_CROPS)
].copy()

recent = deployment[
    deployment["year_start"] >= recent_start
].copy()

print("\nDEPLOYMENT DATASET")

print("Eligible records:", len(deployment))
print("Restricted records:", len(restricted))
print("Eligible districts:", deployment["district_name"].nunique())
print("Eligible crop categories:", deployment["crop_name"].nunique())

print(
    "Recent estimation window:",
    recent_start,
    "to",
    latest_year
)

print("Recent records:", len(recent))


# =====================================================
# BUILD LOCAL HISTORICAL PROFILES
# =====================================================

profiles = {}

for key, group in deployment.groupby(KEYS):

    group = group.sort_values("year_start")

    recent_group = group[
        group["year_start"] >= recent_start
    ]

    total_years = int(
        group["year_start"].nunique()
    )

    recent_years = int(
        recent_group["year_start"].nunique()
    )

    latest_local_year = int(
        group["year_start"].max()
    )

    historical_median = float(
        group[TARGET].median()
    )

    recent_median = (
        float(recent_group[TARGET].median())
        if not recent_group.empty
        else None
    )

    # Provisional data-support policy

    if recent_years >= 3:

        selected_yield = recent_median

        method = "Recent Historical Median"

        status = "Recent historical coverage"

    elif recent_years > 0:

        selected_yield = recent_median

        method = "Limited Recent Historical Median"

        status = "Limited recent coverage"

    else:

        selected_yield = None

        method = "Unavailable"

        status = "Outdated historical data"

    profiles[key] = {
        "historical_years": total_years,
        "recent_years": recent_years,
        "first_year": int(group["year_start"].min()),
        "latest_year": latest_local_year,
        "historical_median": historical_median,
        "recent_median": recent_median,
        "selected_yield": selected_yield,
        "method": method,
        "data_support": status
    }


# =====================================================
# CREATE DEPLOYMENT MODEL
# =====================================================

model = {
    "model_name": "Karnataka Historical Yield Engine",

    "model_version": "deployment_v1",

    "training_end_year": latest_year,

    "recent_start_year": recent_start,

    "prediction_unit": "tonnes/hectare",

    "districts": all_districts,

    "crops": all_crops,

    "restricted_crops": RESTRICTED_CROPS,

    "profiles": profiles
}

model_path = OUTPUT / "deployment_yield_model.joblib"

joblib.dump(
    model,
    model_path
)


# =====================================================
# CREATE COVERAGE REPORT
# =====================================================

coverage_rows = []

for key, profile in profiles.items():

    coverage_rows.append({
        "district_name": key[0],
        "crop_name": key[1],
        "season": key[2],
        **profile
    })

coverage = pd.DataFrame(coverage_rows)

coverage.to_csv(
    OUTPUT / "deployment_yield_coverage.csv",
    index=False
)

deployment.to_csv(
    OUTPUT / "deployment_yield_dataset.csv",
    index=False
)

restricted.to_csv(
    OUTPUT / "restricted_yield_records.csv",
    index=False
)


# =====================================================
# SAVE METADATA
# =====================================================

metadata = {
    "model_name": model["model_name"],

    "model_version": model["model_version"],

    "training_end_year": latest_year,

    "recent_start_year": recent_start,

    "district_count": len(all_districts),

    "eligible_crop_count": int(
        deployment["crop_name"].nunique()
    ),

    "restricted_crop_count": len(RESTRICTED_CROPS),

    "eligible_records": len(deployment),

    "restricted_records": len(restricted),

    "total_profiles": len(profiles),

    "prediction_unit": "tonnes/hectare",

    "independently_validated": False,

    "uses_live_weather": False,

    "uses_farm_soil_data": False,

    "restricted_crops": RESTRICTED_CROPS
}

with open(
    OUTPUT / "deployment_yield_metadata.json",
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        metadata,
        file,
        indent=4
    )


# =====================================================
# PRINT COVERAGE SUMMARY
# =====================================================

print("\n" + "=" * 75)
print("DEPLOYMENT COVERAGE SUMMARY")
print("=" * 75)

print("Recognized districts:", len(all_districts))

print("Total historical profiles:", len(profiles))

print(
    "Available prediction profiles:",
    coverage["selected_yield"].notna().sum()
)

print("\nDATA SUPPORT DISTRIBUTION")

print(
    coverage["data_support"]
    .value_counts()
    .to_string()
)

print("\nRESTRICTED CROPS")

for crop, reason in RESTRICTED_CROPS.items():

    print(crop, ":", reason)


# =====================================================
# TEST SAMPLE PROFILES
# =====================================================

test_cases = [
    ("Bidar", "Rice", "Kharif"),

    ("Bidar", "Tur", "Kharif"),

    ("Shivamogga", "Maize", "Kharif"),

    ("Raichur", "Rice", "Rabi"),

    ("Mandya", "Sugarcane", "Whole Year"),

    ("Vijayanagara", "Maize", "Kharif"),

    ("Vijayanagara", "Rice", "Kharif"),

    ("Dakshina Kannada", "Arecanut", "Whole Year"),

    ("Kodagu", "Cashewnut", "Whole Year")
]

print("\n" + "=" * 75)
print("SAMPLE DEPLOYMENT PROFILES")
print("=" * 75)

for district, crop, season in test_cases:

    print("\n", district, "|", crop, "|", season)

    if crop in RESTRICTED_CROPS:

        print(
            "RESTRICTED:",
            RESTRICTED_CROPS[crop]
        )

        continue

    profile = profiles.get(
        (district, crop, season)
    )

    if profile is None:

        print("No local historical data")

        continue

    print(
        json.dumps(
            profile,
            indent=4,
            allow_nan=False
        )
    )


print("\n" + "=" * 75)
print("GENERATED FILES")
print("=" * 75)

for path in sorted(OUTPUT.iterdir()):

    print(path.name)

print("\n" + "=" * 75)
print("DEPLOYMENT MODEL PREPARATION COMPLETED")
print("=" * 75)