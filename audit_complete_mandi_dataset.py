
from pathlib import Path
from collections import Counter

import pandas as pd
import numpy as np


PROJECT_ROOT = Path(__file__).resolve().parent

DATASET_PATH = (
    PROJECT_ROOT / "karnataka_historical_mandi_prices.csv"
)

CHUNK_SIZE = 100000

if not DATASET_PATH.exists():
    raise FileNotFoundError(DATASET_PATH)


total_records = 0
chunk_count = 0

missing_values = Counter()
invalid_prices = Counter()

district_counts = Counter()
commodity_counts = Counter()
year_counts = Counter()
state_counts = Counter()

markets = set()
district_markets = set()
varieties = set()
grades = set()
commodity_codes = set()

minimum_date = None
maximum_date = None

minimum_modal_price = float("inf")
maximum_modal_price = float("-inf")

invalid_dates = 0
within_chunk_duplicates = 0

district_latest_dates = {}


print("=" * 75)
print("COMPLETE KARNATAKA MANDI DATASET AUDIT")
print("=" * 75)

print("Dataset:", DATASET_PATH)
print("Chunk size:", CHUNK_SIZE)

print("\nProcessing historical records...\n")


for chunk in pd.read_csv(
    DATASET_PATH,
    chunksize=CHUNK_SIZE,
    low_memory=False
):

    chunk_count += 1
    total_records += len(chunk)

    # -----------------------------------------
    # MISSING VALUES
    # -----------------------------------------

    missing_values.update(
        chunk.isna().sum().to_dict()
    )

    # -----------------------------------------
    # DUPLICATES WITHIN EACH CHUNK
    # -----------------------------------------

    within_chunk_duplicates += int(
        chunk.duplicated().sum()
    )

    # -----------------------------------------
    # CATEGORICAL COVERAGE
    # -----------------------------------------

    state_counts.update(
        chunk["State"].dropna().str.strip()
    )

    district_counts.update(
        chunk["District"].dropna().str.strip()
    )

    commodity_counts.update(
        chunk["Commodity"].dropna().str.strip()
    )

    markets.update(
        chunk["Market"].dropna().str.strip()
    )

    district_markets.update(
        chunk[["District", "Market"]]
        .dropna()
        .apply(lambda col: col.str.strip())
        .itertuples(index=False, name=None)
    )

    varieties.update(
        chunk["Variety"].dropna().str.strip()
    )

    grades.update(
        chunk["Grade"].dropna().str.strip()
    )

    commodity_codes.update(
        chunk["Commodity_Code"].dropna()
    )

    # -----------------------------------------
    # DATE VALIDATION
    # -----------------------------------------

    dates = pd.to_datetime(
        chunk["Arrival_Date"],
        format="%Y-%m-%d",
        errors="coerce"
    )

    invalid_dates += int(dates.isna().sum())

    valid_dates = dates.dropna()

    if not valid_dates.empty:

        current_min = valid_dates.min()
        current_max = valid_dates.max()

        if minimum_date is None:
            minimum_date = current_min
        else:
            minimum_date = min(
                minimum_date, current_min
            )

        if maximum_date is None:
            maximum_date = current_max
        else:
            maximum_date = max(
                maximum_date, current_max
            )

        year_counts.update(
            valid_dates.dt.year.astype(int)
        )

    # -----------------------------------------
    # LATEST DATE FOR EACH DISTRICT
    # -----------------------------------------

    date_data = pd.DataFrame({
        "District": chunk["District"].str.strip(),
        "Date": dates
    })

    latest_dates = (
        date_data.dropna()
        .groupby("District")["Date"]
        .max()
    )

    for district, latest_date in latest_dates.items():

        if district not in district_latest_dates:
            district_latest_dates[district] = latest_date
        else:
            district_latest_dates[district] = max(
                district_latest_dates[district],
                latest_date
            )

    # -----------------------------------------
    # PRICE VALIDATION
    # -----------------------------------------

    for column in [
        "Min_Price",
        "Max_Price",
        "Modal_Price"
    ]:

        prices = pd.to_numeric(
            chunk[column],
            errors="coerce"
        )

        invalid_prices[f"{column}_non_numeric"] += int(
            (chunk[column].notna() & prices.isna()).sum()
        )

        invalid_prices[f"{column}_infinite"] += int(
            np.isinf(prices).sum()
        )

        invalid_prices[f"{column}_zero"] += int(
            (prices == 0).sum()
        )

        invalid_prices[f"{column}_negative"] += int(
            (prices < 0).sum()
        )

        chunk[column] = prices

    min_price = chunk["Min_Price"]
    max_price = chunk["Max_Price"]
    modal_price = chunk["Modal_Price"]

    invalid_prices["Min_greater_than_Max"] += int(
        (min_price > max_price).sum()
    )

    invalid_prices["Modal_less_than_Min"] += int(
        (modal_price < min_price).sum()
    )

    invalid_prices["Modal_greater_than_Max"] += int(
        (modal_price > max_price).sum()
    )

    valid_modal = modal_price[
        np.isfinite(modal_price) &
        (modal_price > 0)
    ]

    if not valid_modal.empty:

        minimum_modal_price = min(
            minimum_modal_price,
            valid_modal.min()
        )

        maximum_modal_price = max(
            maximum_modal_price,
            valid_modal.max()
        )

    print(
        f"Chunk {chunk_count:03d} completed | "
        f"Total records: {total_records:,}"
    )


# =============================================
# FINAL AUDIT REPORT
# =============================================

print("\n" + "=" * 75)
print("FINAL DATASET AUDIT REPORT")
print("=" * 75)

print(f"Total records: {total_records:,}")
print("Total chunks:", chunk_count)

print("States:", len(state_counts))
print("Districts:", len(district_counts))
print("Unique market names:", len(markets))
print("District-market pairs:", len(district_markets))
print("Commodities:", len(commodity_counts))
print("Varieties:", len(varieties))
print("Grades:", len(grades))
print("Commodity codes:", len(commodity_codes))

print("\nDATE COVERAGE")
print("-" * 75)

print("Starting date:", minimum_date)
print("Ending date:", maximum_date)
print("Invalid or missing dates:", invalid_dates)

print("\nSTATE-WISE RECORDS")
print("-" * 75)

for state, count in state_counts.most_common():
    print(f"{state:<30} {count:>12,}")

print("\nDISTRICT-WISE RECORDS")
print("-" * 75)

for district, count in sorted(district_counts.items()):
    latest = district_latest_dates.get(district)

    print(
        f"{district:<30} "
        f"{count:>12,} | "
        f"Latest: {latest.date() if latest is not None else 'Unknown'}"
    )

print("\nYEAR-WISE RECORDS")
print("-" * 75)

for year, count in sorted(year_counts.items()):
    print(f"{year}: {count:,}")

print("\nTOP 30 COMMODITIES")
print("-" * 75)

for commodity, count in commodity_counts.most_common(30):
    print(f"{commodity:<40} {count:>12,}")

print("\nMISSING VALUES")
print("-" * 75)

for column, count in missing_values.items():

    percentage = (
        count / total_records * 100
        if total_records else 0
    )

    print(
        f"{column:<30} "
        f"{count:>12,} "
        f"({percentage:.4f}%)"
    )

print("\nPRICE VALIDATION")
print("-" * 75)

for issue, count in invalid_prices.items():
    print(f"{issue:<35} {count:>12,}")

print("\nMODAL PRICE RANGE")
print("-" * 75)

print(
    "Minimum positive finite modal price:",
    minimum_modal_price
    if np.isfinite(minimum_modal_price)
    else "Not available"
)

print(
    "Maximum positive finite modal price:",
    maximum_modal_price
    if np.isfinite(maximum_modal_price)
    else "Not available"
)

print("\nDUPLICATE RECORDS")
print("-" * 75)

print(
    "Duplicates within chunks:",
    within_chunk_duplicates
)

print(
    "Note: Cross-chunk duplicates "
    "require a separate audit."
)


# =============================================
# SAVE AUDIT REPORTS
# =============================================

OUTPUT_DIR = PROJECT_ROOT / "ml" / "market_price_audit"

OUTPUT_DIR.mkdir(
    parents=True,
    exist_ok=True
)

district_report = pd.DataFrame([
    {
        "district": district,
        "total_records": count,
        "latest_arrival_date": district_latest_dates.get(
            district
        )
    }
    for district, count in sorted(district_counts.items())
])

commodity_report = pd.DataFrame([
    {
        "commodity": commodity,
        "total_records": count
    }
    for commodity, count in commodity_counts.most_common()
])

year_report = pd.DataFrame([
    {
        "year": year,
        "total_records": count
    }
    for year, count in sorted(year_counts.items())
])

quality_report = pd.DataFrame([
    {
        "issue": issue,
        "affected_records": count
    }
    for issue, count in invalid_prices.items()
])

district_report.to_csv(
    OUTPUT_DIR / "district_coverage.csv",
    index=False
)

commodity_report.to_csv(
    OUTPUT_DIR / "commodity_coverage.csv",
    index=False
)

year_report.to_csv(
    OUTPUT_DIR / "yearly_coverage.csv",
    index=False
)

quality_report.to_csv(
    OUTPUT_DIR / "price_quality_report.csv",
    index=False
)

print("\nAUDIT REPORTS SAVED")
print("-" * 75)

print(OUTPUT_DIR.resolve())

print("\n" + "=" * 75)
print("COMPLETE DATASET AUDIT FINISHED")
print("=" * 75)
