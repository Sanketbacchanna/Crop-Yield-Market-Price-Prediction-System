import pandas as pd
import numpy as np
from pathlib import Path

DATASET_DIR = Path("ml/datasets")

SOURCE = DATASET_DIR / "karnataka_weather_2015_2026.csv"

OUTPUT = DATASET_DIR / "karnataka_seasonal_weather.csv"

df = pd.read_csv(SOURCE)

print("=" * 70)
print("KARNATAKA SEASONAL WEATHER PREPARATION")
print("=" * 70)

# 1. Standardize column names
df.columns = df.columns.str.strip().str.lower()

df = df.rename(columns={
    "district": "district_name"
})

df["district_name"] = df["district_name"].str.strip()

df["date"] = pd.to_datetime(
    df["date"],
    errors="coerce"
)

print("\nOriginal daily records:", len(df))

# 2. Validate weather measurements
weather_columns = [
    "temperature_mean_c",
    "temperature_max_c",
    "temperature_min_c",
    "humidity_mean_pct",
    "rainfall_mm"
]

for column in weather_columns:
    df[column] = pd.to_numeric(
        df[column],
        errors="coerce"
    )

invalid = (
    df["date"].isna()
    | df["district_name"].isna()
    | ~np.isfinite(df[weather_columns]).all(axis=1)
    | (df["rainfall_mm"] < 0)
    | ~df["humidity_mean_pct"].between(0, 100)
    | (
        df["temperature_min_c"]
        > df["temperature_mean_c"]
    )
    | (
        df["temperature_mean_c"]
        > df["temperature_max_c"]
    )
)

print("Invalid weather records:", invalid.sum())

df = df.loc[~invalid].copy()

# 3. Check district-date uniqueness
duplicate_keys = df.duplicated(
    subset=["district_name", "date"],
    keep=False
)

print(
    "Duplicate district-date records:",
    duplicate_keys.sum()
)

if duplicate_keys.any():
    raise ValueError(
        "Resolve duplicate district-date records first."
    )

# 4. Define agricultural season windows
def get_season_windows(year):
    return {
        "Kharif": (
            f"{year}-06-01",
            f"{year}-10-31"
        ),
        "Rabi": (
            f"{year}-11-01",
            f"{year + 1}-03-31"
        ),
        "Summer": (
            f"{year + 1}-03-01",
            f"{year + 1}-05-31"
        ),
        "Whole Year": (
            f"{year}-06-01",
            f"{year + 1}-05-31"
        )
    }

# 5. Generate seasonal weather features
records = []
incomplete = []

first_year = int(df["date"].dt.year.min())
last_year = int(df["date"].dt.year.max())

for district, district_df in df.groupby(
    "district_name"
):
    district_df = district_df.sort_values("date")

    for year in range(first_year, last_year + 1):

        for season, dates in get_season_windows(
            year
        ).items():

            start = pd.Timestamp(dates[0])
            end = pd.Timestamp(dates[1])

            seasonal_df = district_df[
                district_df["date"].between(
                    start, end
                )
            ]

            expected_days = (end - start).days + 1

            available_days = len(seasonal_df)

            # Exclude incomplete seasons
            if available_days != expected_days:
                incomplete.append({
                    "district_name": district,
                    "year_start": year,
                    "season": season,
                    "expected_days": expected_days,
                    "available_days": available_days
                })
                continue

            rainfall = seasonal_df["rainfall_mm"]

            records.append({
                "district_name": district,
                "year_start": year,
                "season": season,

                "season_start": start.date(),
                "season_end": end.date(),

                "weather_days": available_days,

                "avg_temperature_c":
                    seasonal_df[
                        "temperature_mean_c"
                    ].mean(),

                "avg_max_temperature_c":
                    seasonal_df[
                        "temperature_max_c"
                    ].mean(),

                "avg_min_temperature_c":
                    seasonal_df[
                        "temperature_min_c"
                    ].mean(),

                "highest_temperature_c":
                    seasonal_df[
                        "temperature_max_c"
                    ].max(),

                "lowest_temperature_c":
                    seasonal_df[
                        "temperature_min_c"
                    ].min(),

                "avg_humidity_pct":
                    seasonal_df[
                        "humidity_mean_pct"
                    ].mean(),

                "total_rainfall_mm":
                    rainfall.sum(),

                "avg_daily_rainfall_mm":
                    rainfall.mean(),

                "maximum_daily_rainfall_mm":
                    rainfall.max(),

                "rainy_days":
                    (rainfall >= 1).sum(),

                "dry_days":
                    (rainfall < 1).sum(),

                "heavy_rain_days":
                    (rainfall >= 50).sum(),

                "extreme_heat_days":
                    (
                        seasonal_df[
                            "temperature_max_c"
                        ] >= 35
                    ).sum()
            })

# 6. Create seasonal dataset
seasonal_weather = pd.DataFrame(records)

if seasonal_weather.empty:
    raise ValueError(
        "No complete seasonal records generated."
    )

seasonal_weather = seasonal_weather.round(3)

seasonal_weather = seasonal_weather.sort_values(
    ["district_name", "year_start", "season"]
)

# 7. Save output
seasonal_weather.to_csv(
    OUTPUT,
    index=False
)

incomplete_df = pd.DataFrame(incomplete)

incomplete_df.to_csv(
    DATASET_DIR / "incomplete_weather_seasons.csv",
    index=False
)

# 8. Display summary
print("\nSEASONAL WEATHER SUMMARY")

print("Total seasonal records:", len(seasonal_weather))

print(
    "Districts:",
    seasonal_weather["district_name"].nunique()
)

print(
    "Years:",
    seasonal_weather["year_start"].min(),
    "to",
    seasonal_weather["year_start"].max()
)

print("Incomplete seasons:", len(incomplete_df))

print("\nRECORDS PER SEASON")

print(
    seasonal_weather["season"]
    .value_counts()
    .to_string()
)

print("\nRECORDS PER YEAR")

print(
    seasonal_weather["year_start"]
    .value_counts()
    .sort_index()
    .to_string()
)

print("\nMISSING VALUES")

print(
    seasonal_weather.isna()
    .sum()
    .to_string()
)

print("\nFIRST 5 SEASONAL RECORDS")

print(
    seasonal_weather.head()
    .to_string(index=False)
)

# 9. Check compatibility with yield dataset
yield_df = pd.read_csv(
    DATASET_DIR /
    "karnataka_yield_advanced_cleaned.csv"
)

join_keys = [
    "district_name",
    "year_start",
    "season"
]

matched = yield_df.merge(
    seasonal_weather[join_keys],
    on=join_keys,
    how="inner",
    validate="many_to_one"
)

print("\nAGRICULTURAL DATA COMPATIBILITY")

print("Matching yield records:", len(matched))

print(
    "Matching districts:",
    matched["district_name"].nunique()
)

print(
    "Matching crops:",
    matched["crop_name"].nunique()
)

print("\nOutput file:", OUTPUT)

print("\n" + "=" * 70)
print("SEASONAL WEATHER PREPARATION COMPLETED")
print("=" * 70)