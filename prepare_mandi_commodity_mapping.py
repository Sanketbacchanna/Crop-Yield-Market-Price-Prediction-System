
from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

AUDIT_DIR = (
    PROJECT_ROOT / "ml" / "market_price_audit"
)

SOURCE_PATH = (
    AUDIT_DIR / "commodity_code_mapping.csv"
)


# =============================================
# PROPOSED COMMODITY ALIASES
# =============================================

COMMODITY_ALIASES = {

    ("14", "Sunflower"):
        "Sunflower",

    ("14", "Sunflower/Sunflower Seed"):
        "Sunflower",

    ("2", "Paddy (Common)"):
        "Paddy (Common)",

    ("2", "Paddy (Dhan)(Common)"):
        "Paddy (Common)",

    ("296", "Elephant Yam (Suran)"):
        "Elephant Yam (Suran)",

    ("296", "Elephant Yam (Suran)/Amorphophallus"):
        "Elephant Yam (Suran)",

}


# =============================================
# USER-FRIENDLY DISPLAY NAMES
# =============================================

DISPLAY_NAMES = {

    "Arecanut (Betelnut/Supari)":
        "Arecanut",

    "Bengal Gram (Gram)(Whole)":
        "Bengal Gram",

    "Black Gram (Urd Beans)(Whole)":
        "Black Gram",

    "Green Gram (Moong)(Whole)":
        "Green Gram",

    "Arhar (Tur/Red Gram)(Whole)":
        "Tur (Red Gram)",

    "Jowar (Sorghum)":
        "Jowar",

    "Ragi (Finger Millet)":
        "Ragi",

    "Gur (Jaggery)":
        "Jaggery",

    "Cucumbar (Kheera)":
        "Cucumber",

    "Raddish":
        "Radish",

    "Bhindi (Ladies Finger)":
        "Lady's Finger",

    "Ridgeguard (Tori)":
        "Ridge Gourd",

}


print("=" * 75)
print("KARNATAKA MANDI COMMODITY NORMALIZATION")
print("=" * 75)


# =============================================
# LOAD COMMODITY REPORT
# =============================================

source = pd.read_csv(
    SOURCE_PATH,
    dtype={
        "commodity_code": "string"
    }
)

print("\nOriginal commodity names:",
      source["commodity"].nunique())

print("Original commodity codes:",
      source["commodity_code"].nunique())

print("Original commodity-code combinations:",
      len(source))

print("Historical records:",
      f"{source['total_records'].sum():,}")


# =============================================
# PREPARE MAPPING
# =============================================

mapping_rows = []

for row in source.itertuples(index=False):

    original_name = str(
        row.commodity
    ).strip()

    original_code = str(
        row.commodity_code
    ).strip()

    key = (
        original_code,
        original_name
    )

    standard_name = COMMODITY_ALIASES.get(
        key,
        original_name
    )

    display_name = DISPLAY_NAMES.get(
        standard_name,
        standard_name
    )

    # Keep different commodity codes separate.

    commodity_id = (
        f"{original_code}:{standard_name}"
    )

    if original_name == "Moath Dal":

        status = "Code conflict - review required"

        display_name = (
            f"Moath Dal (Code {original_code})"
        )

    elif key in COMMODITY_ALIASES:

        status = "Proposed commodity alias"

    else:

        status = "Original identity retained"

    mapping_rows.append({

        "commodity_id": commodity_id,

        "original_commodity": original_name,

        "original_commodity_code": original_code,

        "standard_commodity": standard_name,

        "display_name": display_name,

        "total_records": row.total_records,

        "mapping_status": status,

        "source_verified": False,

    })


mapping = pd.DataFrame(mapping_rows)


# =============================================
# VALIDATION
# =============================================

duplicate_keys = mapping.duplicated(
    subset=[
        "original_commodity",
        "original_commodity_code"
    ]
).sum()

if duplicate_keys:

    raise ValueError(
        "Duplicate original commodity keys found."
    )

if (
    mapping["total_records"].sum()
    != source["total_records"].sum()
):

    raise ValueError(
        "Historical record counts do not match."
    )


# =============================================
# STANDARD COMMODITY SUMMARY
# =============================================

summary = (

    mapping.groupby(
        [
            "commodity_id",
            "standard_commodity",
            "display_name"
        ]
    )

    .agg(

        total_records=(
            "total_records", "sum"
        ),

        original_name_count=(
            "original_commodity", "nunique"
        ),

        original_names=(
            "original_commodity",
            lambda values: " | ".join(
                sorted(set(values))
            )
        )

    )

    .reset_index()

    .sort_values(
        "total_records",
        ascending=False
    )

)


# =============================================
# COMBINED COMMODITY ALIASES
# =============================================

combined = summary[
    summary["original_name_count"] > 1
].copy()

print("\n" + "=" * 75)
print("PROPOSED COMBINED COMMODITY ALIASES")
print("=" * 75)

print(
    combined.to_string(index=False)
)


# =============================================
# UNRESOLVED COMMODITY CONFLICTS
# =============================================

conflicts = mapping[
    mapping["mapping_status"]
    == "Code conflict - review required"
].copy()

print("\n" + "=" * 75)
print("COMMODITY CONFLICTS REQUIRING REVIEW")
print("=" * 75)

print(
    conflicts.to_string(index=False)
)


# =============================================
# TOP STANDARD COMMODITIES
# =============================================

print("\n" + "=" * 75)
print("TOP 30 STANDARD COMMODITIES")
print("=" * 75)

print(

    summary[
        [
            "standard_commodity",
            "display_name",
            "total_records"
        ]
    ].head(30).to_string(index=False)

)


# =============================================
# SAVE REPORTS
# =============================================

mapping.to_csv(
    AUDIT_DIR / "mandi_commodity_mapping.csv",
    index=False
)

summary.to_csv(
    AUDIT_DIR / "normalized_commodity_coverage.csv",
    index=False
)

combined.to_csv(
    AUDIT_DIR / "combined_commodity_aliases.csv",
    index=False
)

conflicts.to_csv(
    AUDIT_DIR / "unresolved_commodity_conflicts.csv",
    index=False
)


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL COMMODITY NORMALIZATION SUMMARY")
print("=" * 75)

print(
    "Original commodity names:",
    source["commodity"].nunique()
)

print(
    "Original commodity-code combinations:",
    len(source)
)

print(
    "Proposed standard commodity names:",
    mapping["standard_commodity"].nunique()
)

print(
    "Proposed commodity identities:",
    mapping["commodity_id"].nunique()
)

print(
    "Combined alias groups:",
    len(combined)
)

print(
    "Unresolved commodity-code combinations:",
    len(conflicts)
)

print(
    "Mapped historical records:",
    f"{mapping['total_records'].sum():,}"
)

print(
    "Duplicate mapping keys:",
    duplicate_keys
)

print(
    "Independently verified mappings:",
    int(mapping["source_verified"].sum())
)

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("COMMODITY NORMALIZATION COMPLETED")
print("=" * 75)
