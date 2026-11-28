import pandas as pd
from pathlib import Path

DATASET_DIR = Path("ml/datasets")

files = [
    "Crop_Yield.csv",
    "Crop_Yield_backup.csv",
    "Crop_Yield_Cleaned.csv"
]

print("=" * 70)
print("CROP YIELD DATASET COMPARISON")
print("=" * 70)

for filename in files:

    path = DATASET_DIR / filename

    print("\n" + "=" * 70)
    print("DATASET:", filename)
    print("=" * 70)

    if not path.exists():
        print("File not found")
        continue

    try:
        df = pd.read_csv(path)

        print("File size (MB):", round(
            path.stat().st_size / (1024 * 1024), 2
        ))

        print("Total records:", len(df))
        print("Total columns:", len(df.columns))
        print("Columns:", df.columns.tolist())

        # Standardize column names for inspection
        df.columns = (
            df.columns.str.strip()
            .str.lower()
            .str.replace(" ", "_")
        )

        if "state" in df.columns:
            print("\nStates:", df["state"].nunique())
            print(df["state"].unique())

        if "district" in df.columns:
            print("\nTotal districts:",
                  df["district"].nunique())

        if "crop" in df.columns:
            print("Total crops:",
                  df["crop"].nunique())

        if "crop_year" in df.columns:
            print("\nYear coverage:")
            print("Starting year:", df["crop_year"].min())
            print("Ending year:", df["crop_year"].max())

            print("\nRecords per year:")
            print(
                df["crop_year"]
                .value_counts()
                .sort_index()
                .to_string()
            )

        if "production_unit" in df.columns:
            print("\nProduction units:")
            print(df["production_unit"].value_counts())

        print("\nDuplicate records:",
              df.duplicated().sum())

        print("\nMissing values:")
        print(df.isnull().sum().to_string())

        print("\nFirst 3 records:")
        print(df.head(3).to_string(index=False))

    except Exception as error:
        print("Error:", error)

print("\n" + "=" * 70)
print("DATASET COMPARISON COMPLETED")
print("=" * 70)