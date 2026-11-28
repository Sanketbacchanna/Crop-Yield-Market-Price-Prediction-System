
from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent

DATASETS_DIR = PROJECT_ROOT / "ml" / "datasets"

FILES = [
    DATASETS_DIR / "mandi_daily_prices.csv",
    DATASETS_DIR / "mandi_daily_2026_11_28.csv"
]


for file_path in FILES:

    print("\n" + "=" * 75)
    print("DATASET:", file_path.name)
    print("=" * 75)

    if not file_path.exists():
        print("File not found:", file_path)
        continue

    df = pd.read_csv(file_path)

    df.columns = (
        df.columns.str.strip()
        .str.lower()
        .str.replace(" ", "_")
    )

    print(
        "File size:",
        round(file_path.stat().st_size / (1024 ** 2), 2),
        "MB"
    )

    print("Total records:", f"{len(df):,}")

    print("\nColumns:")
    print(df.columns.tolist())

    print("\nMissing values:")
    print(df.isnull().sum())

    print("\nDuplicate records:")
    print(df.duplicated().sum())

    if "state" not in df.columns:
        print("State column not found.")
        continue

    print("\nTotal states:", df["state"].nunique())

    karnataka = df[
        df["state"].astype(str)
        .str.strip()
        .str.casefold()
        .eq("karnataka")
    ].copy()

    print("\nKARNATAKA DATA")
    print("-" * 75)

    print("Records:", f"{len(karnataka):,}")

    for column in ["district", "market", "commodity"]:

        if column in karnataka.columns:

            print(
                f"Unique {column}:",
                karnataka[column].nunique()
            )

    if "arrival_date" in karnataka.columns:

        dates = pd.to_datetime(
            karnataka["arrival_date"],
            format="mixed",
            dayfirst=True,
            errors="coerce"
        )

        print("\nEarliest date:", dates.min())
        print("Latest date:", dates.max())
        print("Invalid dates:", dates.isna().sum())

        print("\nLatest 10 reporting dates:")

        print(
            dates.dt.date.value_counts()
            .sort_index(ascending=False)
            .head(10)
        )

    if "district" in karnataka.columns:

        print("\nDistrict-wise records:")

        print(
            karnataka["district"]
            .value_counts()
            .to_string()
        )

    print("\nSample records:")

    print(
        karnataka.head(5)
        .to_string(index=False)
    )


print("\n" + "=" * 75)
print("DAILY MANDI DATASET COMPARISON COMPLETED")
print("=" * 75)
