
from pathlib import Path
from collections import Counter

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

DATASET_PATH = (
    PROJECT_ROOT
    / "karnataka_historical_mandi_prices.csv"
)

AUDIT_DIR = (
    PROJECT_ROOT / "ml" / "market_price_audit"
)

MAPPING_PATH = (
    AUDIT_DIR / "mandi_location_mapping.csv"
)


print("=" * 75)
print("MANDI MARKET ALIAS AND COMMODITY AUDIT")
print("=" * 75)


# =============================================
# LOAD LOCATION MAPPING
# =============================================

mapping = pd.read_csv(
    MAPPING_PATH,
    parse_dates=[
        "first_arrival_date",
        "latest_arrival_date"
    ]
)

mapping = mapping[
    mapping["mapping_status"] == "Proposed"
].copy()


# =============================================
# MARKET ALIAS DATE OVERLAP
# =============================================

alias_rows = []

for key, group in mapping.groupby(
    ["district_name", "market_name"]
):

    if len(group) < 2:
        continue

    district, market = key

    group = group.sort_values(
        "first_arrival_date"
    )

    records = list(
        group.itertuples(index=False)
    )

    for i in range(len(records)):

        for j in range(i + 1, len(records)):

            first = records[i]
            second = records[j]

            overlap_start = max(
                first.first_arrival_date,
                second.first_arrival_date
            )

            overlap_end = min(
                first.latest_arrival_date,
                second.latest_arrival_date
            )

            overlap_days = max(
                0,
                (overlap_end - overlap_start).days + 1
            )

            gap_days = max(
                0,
                (overlap_start - overlap_end).days - 1
            )

            alias_rows.append({

                "district_name": district,

                "proposed_market_name": market,

                "first_market_label":
                    first.original_market,

                "second_market_label":
                    second.original_market,

                "first_market_end":
                    first.latest_arrival_date,

                "second_market_start":
                    second.first_arrival_date,

                "overlap_days": overlap_days,

                "gap_days": gap_days,

                "review_status": (
                    "Overlapping date ranges"
                    if overlap_days > 0
                    else "Non-overlapping date ranges"
                )

            })


alias_report = pd.DataFrame(alias_rows)

overlapping = alias_report[
    alias_report["overlap_days"] > 0
]

non_overlapping = alias_report[
    alias_report["overlap_days"] == 0
]


print("\nMARKET ALIAS AUDIT")
print("-" * 75)

print("Alias pairs:", len(alias_report))

print(
    "Overlapping date ranges:",
    len(overlapping)
)

print(
    "Non-overlapping date ranges:",
    len(non_overlapping)
)

print("\nOVERLAPPING MARKET ALIASES")

if overlapping.empty:
    print("None")
else:
    print(
        overlapping.to_string(index=False)
    )


print("\nLARGEST REPORTING GAPS")

print(
    alias_report.sort_values(
        "gap_days",
        ascending=False
    ).head(15).to_string(index=False)
)


# =============================================
# COMMODITY AND VARIETY AUDIT
# =============================================

commodity_counts = Counter()
commodity_code_counts = Counter()
commodity_variety_counts = Counter()
commodity_grade_counts = Counter()

commodity_first_dates = {}
commodity_latest_dates = {}

total_records = 0


print("\n" + "=" * 75)
print("PROCESSING COMMODITY RECORDS")
print("=" * 75)


for index, chunk in enumerate(

    pd.read_csv(
        DATASET_PATH,
        usecols=[
            "Commodity",
            "Commodity_Code",
            "Variety",
            "Grade",
            "Arrival_Date"
        ],
        chunksize=100000,
        dtype={
            "Commodity_Code": "string"
        }
    ),

    start=1

):

    total_records += len(chunk)

    for column in [
        "Commodity",
        "Commodity_Code",
        "Variety",
        "Grade"
    ]:

        chunk[column] = (
            chunk[column].str.strip()
        )

    commodity_counts.update(
        chunk["Commodity"].dropna()
    )

    commodity_code_counts.update(

        chunk.groupby(
            ["Commodity", "Commodity_Code"]
        ).size().to_dict()

    )

    commodity_variety_counts.update(

        chunk.groupby(
            ["Commodity", "Variety"]
        ).size().to_dict()

    )

    commodity_grade_counts.update(

        chunk.groupby(
            ["Commodity", "Grade"]
        ).size().to_dict()

    )

    chunk["Arrival_Date"] = pd.to_datetime(
        chunk["Arrival_Date"],
        format="%Y-%m-%d",
        errors="coerce"
    )

    grouped_dates = chunk.groupby(
        "Commodity"
    )["Arrival_Date"].agg(
        ["min", "max"]
    )

    for commodity, row in grouped_dates.iterrows():

        first_date = row["min"]
        latest_date = row["max"]

        if commodity not in commodity_first_dates:

            commodity_first_dates[commodity] = first_date

        else:

            commodity_first_dates[commodity] = min(
                commodity_first_dates[commodity],
                first_date
            )

        if commodity not in commodity_latest_dates:

            commodity_latest_dates[commodity] = latest_date

        else:

            commodity_latest_dates[commodity] = max(
                commodity_latest_dates[commodity],
                latest_date
            )

    print(
        f"Chunk {index:03d} completed | "
        f"Records: {total_records:,}"
    )


# =============================================
# COMMODITY CODE MAPPING
# =============================================

code_report = pd.DataFrame([

    {
        "commodity": commodity,
        "commodity_code": code,
        "total_records": count
    }

    for (commodity, code), count
    in commodity_code_counts.items()

])


codes_with_multiple_names = (

    code_report.groupby("commodity_code")

    .agg(
        commodity_count=("commodity", "nunique"),

        commodity_names=(
            "commodity",
            lambda values: " | ".join(
                sorted(set(values))
            )
        ),

        total_records=("total_records", "sum")
    )

    .reset_index()

)

codes_with_multiple_names = (
    codes_with_multiple_names[
        codes_with_multiple_names[
            "commodity_count"
        ] > 1
    ]
)


names_with_multiple_codes = (

    code_report.groupby("commodity")

    .agg(
        code_count=("commodity_code", "nunique"),

        commodity_codes=(
            "commodity_code",
            lambda values: " | ".join(
                sorted(set(values))
            )
        ),

        total_records=("total_records", "sum")
    )

    .reset_index()

)

names_with_multiple_codes = (
    names_with_multiple_codes[
        names_with_multiple_codes[
            "code_count"
        ] > 1
    ]
)


print("\n" + "=" * 75)
print("COMMODITY CODE CONFLICTS")
print("=" * 75)

print(
    "\nCodes with multiple commodity names:",
    len(codes_with_multiple_names)
)

print(
    codes_with_multiple_names.to_string(
        index=False
    )
)

print(
    "\nCommodity names with multiple codes:",
    len(names_with_multiple_codes)
)

print(
    names_with_multiple_codes.to_string(
        index=False
    )
)


# =============================================
# VARIETY AND GRADE REPORTS
# =============================================

variety_report = pd.DataFrame([

    {
        "commodity": commodity,
        "variety": variety,
        "total_records": count
    }

    for (commodity, variety), count
    in commodity_variety_counts.items()

])

grade_report = pd.DataFrame([

    {
        "commodity": commodity,
        "grade": grade,
        "total_records": count
    }

    for (commodity, grade), count
    in commodity_grade_counts.items()

])


# =============================================
# COMMODITY COVERAGE REPORT
# =============================================

commodity_summary = pd.DataFrame([

    {
        "commodity": commodity,

        "total_records": count,

        "first_arrival_date":
            commodity_first_dates.get(commodity),

        "latest_arrival_date":
            commodity_latest_dates.get(commodity)
    }

    for commodity, count
    in commodity_counts.most_common()

])

commodity_summary = commodity_summary.merge(

    variety_report.groupby("commodity")
    ["variety"].nunique()
    .rename("unique_varieties")
    .reset_index(),

    on="commodity",
    how="left",
    validate="one_to_one"

)

commodity_summary = commodity_summary.merge(

    grade_report.groupby("commodity")
    ["grade"].nunique()
    .rename("unique_grades")
    .reset_index(),

    on="commodity",
    how="left",
    validate="one_to_one"

)


print("\nTOP 20 COMMODITIES BY COVERAGE")
print("-" * 75)

print(
    commodity_summary.head(20)
    .to_string(index=False)
)


# =============================================
# SAVE REPORTS
# =============================================

reports = {

    "market_alias_date_audit.csv":
        alias_report,

    "market_alias_overlaps.csv":
        overlapping,

    "commodity_code_mapping.csv":
        code_report,

    "commodity_code_conflicts.csv":
        codes_with_multiple_names,

    "commodity_name_conflicts.csv":
        names_with_multiple_codes,

    "commodity_variety_mapping.csv":
        variety_report,

    "commodity_grade_mapping.csv":
        grade_report,

    "detailed_commodity_coverage.csv":
        commodity_summary

}

for filename, dataframe in reports.items():

    dataframe.to_csv(
        AUDIT_DIR / filename,
        index=False
    )


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL ALIAS AND COMMODITY AUDIT")
print("=" * 75)

print(
    "Total historical records:",
    f"{total_records:,}"
)

print(
    "Unique commodity names:",
    len(commodity_counts)
)

print(
    "Unique commodity codes:",
    code_report["commodity_code"].nunique()
)

print(
    "Commodity-code combinations:",
    len(code_report)
)

print(
    "Commodity-variety combinations:",
    len(variety_report)
)

print(
    "Commodity-grade combinations:",
    len(grade_report)
)

print(
    "Market alias pairs:",
    len(alias_report)
)

print(
    "Overlapping alias date ranges:",
    len(overlapping)
)

print(
    "Codes with multiple names:",
    len(codes_with_multiple_names)
)

print(
    "Names with multiple codes:",
    len(names_with_multiple_codes)
)

print(
    "Generated reports:",
    len(reports)
)

print("\nReports saved to:")
print(AUDIT_DIR.resolve())

print("\n" + "=" * 75)
print("ALIAS AND COMMODITY AUDIT COMPLETED")
print("=" * 75)
