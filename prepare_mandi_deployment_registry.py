
from pathlib import Path
import json

try:
    import duckdb  # type: ignore[import-not-found]
except ImportError as exc:
    raise SystemExit(
        "DuckDB is required. Install it with: python -m pip install duckdb"
    ) from exc
import pandas as pd
import numpy as np


ROOT = Path(__file__).resolve().parent

DATA_DIR = ROOT / "ml" / "market_price_data"

ARTIFACTS = ROOT / "ml" / "market_price_artifacts"

HYBRID = ARTIFACTS / "hybrid_engine"

OUTPUT = ARTIFACTS / "deployment_registry"

OUTPUT.mkdir(parents=True, exist_ok=True)


REGISTRY_PATH = HYBRID / "hybrid_model_registry.csv"

UNIFIED_PATH = DATA_DIR / "karnataka_mandi_unified.parquet"

FEATURE_PATH = DATA_DIR / "mandi_timeseries_features.parquet"


HORIZONS = [7, 15, 30]

MIN_VALIDATION_SAMPLES = 30

MIN_TEST_SAMPLES = 30

MAX_ACCEPTABLE_MAPE = 35.0

MAX_PRICE_AGE_DAYS = 7


KEY_COLUMNS = [
    "district_name",
    "market_id",
    "commodity_id",
    "variety",
    "grade"
]


def sql_path(path):

    return path.as_posix().replace("'", "''")


print("=" * 75)
print("MANDI FORECAST DEPLOYMENT REGISTRY")
print("=" * 75)


# =============================================
# VALIDATE REQUIRED FILES
# =============================================

required_files = [

    REGISTRY_PATH,

    UNIFIED_PATH,

    FEATURE_PATH

]

for path in required_files:

    if not path.exists():

        raise FileNotFoundError(path)


# =============================================
# LOAD HYBRID MODEL REGISTRY
# =============================================

registry = pd.read_csv(
    REGISTRY_PATH
)

registry["series_id"] = (
    registry["series_id"].astype("int64")
)

if registry.duplicated(
    ["series_id", "horizon_days"]
).any():

    raise ValueError(
        "Duplicate model registry profiles."
    )

print(
    "Hybrid registry profiles:",
    f"{len(registry):,}"
)


# =============================================
# DATABASE CONNECTION
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")

con.execute("SET threads = 2")

con.execute(f"""
    CREATE VIEW unified AS

    SELECT *

    FROM read_parquet(
        '{sql_path(UNIFIED_PATH)}'
    )
""")

con.execute(f"""
    CREATE VIEW features AS

    SELECT *

    FROM read_parquet(
        '{sql_path(FEATURE_PATH)}'
    )
""")


# =============================================
# LOAD HISTORICAL TEST PREDICTIONS
# =============================================

test_frames = []

for horizon in HORIZONS:

    path = (

        HYBRID /

        f"hybrid_test_predictions_{horizon}d.parquet"

    )

    if not path.exists():

        raise FileNotFoundError(path)

    df = con.read_parquet(
        path.as_posix()
    ).df()

    df["horizon_days"] = horizon

    test_frames.append(df)

    print(
        f"{horizon}-day test samples:",
        f"{len(df):,}"
    )


test = pd.concat(
    test_frames,
    ignore_index=True
)


if test.duplicated([

    "series_id",

    "horizon_days",

    "arrival_date"

]).any():

    raise ValueError(
        "Duplicate test prediction keys."
    )


for column in ["actual_price", "Hybrid"]:

    values = pd.to_numeric(
        test[column],
        errors="coerce"
    )

    if (
        not np.isfinite(values).all()
        or (values <= 0).any()
    ):

        raise ValueError(
            f"Invalid values in {column}"
        )

    test[column] = values


# =============================================
# CALCULATE TEST ERRORS
# =============================================

test["absolute_error"] = (

    test["actual_price"]

    - test["Hybrid"]

).abs()


test["ape"] = (

    100 * test["absolute_error"]

    / test["actual_price"]

)


test["squared_error"] = (

    test["actual_price"]

    - test["Hybrid"]

) ** 2


test["direction_correct"] = (

    np.sign(

        test["actual_price"]

        - test["modal_price"]

    )

    == np.sign(

        test["Hybrid"]

        - test["modal_price"]

    )

)


evaluation_rows = []

for keys, group in test.groupby([

    "series_id",

    "horizon_days"

]):

    series_id, horizon = keys

    evaluation_rows.append({

        "series_id": int(series_id),

        "horizon_days": int(horizon),

        "test_samples": len(group),

        "test_mae":
            group["absolute_error"].mean(),

        "test_rmse":

            np.sqrt(
                group["squared_error"].mean()
            ),

        "test_mape_pct":
            group["ape"].mean(),

        "test_wape_pct":

            100 *

            group["absolute_error"].sum()

            / group["actual_price"].sum(),

        "median_ape_pct":
            group["ape"].median(),

        "p90_ape_pct":
            group["ape"].quantile(0.90),

        "direction_accuracy_pct":

            100 *

            group["direction_correct"].mean(),

        "latest_test_target":

            group[
                "forecast_target_date"
            ].max()

    })


evaluation = pd.DataFrame(
    evaluation_rows
)


# =============================================
# LATEST FEATURE AVAILABILITY
# =============================================

print("\nChecking historical feature availability...")


feature_support = con.execute("""
    SELECT

        series_id,

        COUNT(*) AS feature_records,

        MIN(arrival_date)
            AS first_feature_date,

        MAX(arrival_date)
            AS latest_feature_date

    FROM features

    GROUP BY series_id
""").df()


# =============================================
# LATEST MARKET OBSERVATION
# =============================================

print("Checking latest market observations...")


market_support = con.execute("""
    SELECT

        district_name,

        market_id,

        commodity_id,

        variety,

        grade,

        COUNT(*) AS market_records,

        COUNT(DISTINCT arrival_date)
            AS reporting_days,

        MIN(arrival_date)
            AS first_market_observation,

        MAX(arrival_date)
            AS latest_market_observation,

        COUNT(*) FILTER (

            WHERE source_type = 'Daily CSV'

        ) AS daily_records,

        COUNT(*) FILTER (

            WHERE unit_verified = TRUE

        ) AS verified_unit_records

    FROM unified

    WHERE mapping_complete = TRUE

      AND date_valid = TRUE

      AND price_valid = TRUE

      AND repeated_observation_key = FALSE

    GROUP BY

        district_name,

        market_id,

        commodity_id,

        variety,

        grade
""").df()


# =============================================
# COMBINE REGISTRY AND SUPPORT
# =============================================

deployment = registry.merge(

    evaluation,

    on=["series_id", "horizon_days"],

    how="left",

    validate="one_to_one"

)


deployment = deployment.merge(

    feature_support,

    on="series_id",

    how="left",

    validate="many_to_one"

)


# Normalize missing keys consistently.
# This avoids CSV and Parquet null differences.

for column in KEY_COLUMNS:

    deployment[column] = (

        deployment[column]

        .astype("string")

        .fillna("")

    )

    market_support[column] = (

        market_support[column]

        .astype("string")

        .fillna("")

    )


if market_support.duplicated(
    KEY_COLUMNS
).any():

    raise ValueError(
        "Duplicate normalized market keys."
    )


deployment = deployment.merge(

    market_support,

    on=KEY_COLUMNS,

    how="left",

    validate="many_to_one"

)


if len(deployment) != len(registry):

    raise ValueError(
        "Registry row count changed unexpectedly."
    )


# =============================================
# NORMALIZE COUNTS AND DATES
# =============================================

count_columns = [

    "test_samples",

    "feature_records",

    "market_records",

    "reporting_days",

    "daily_records",

    "verified_unit_records"

]


for column in count_columns:

    deployment[column] = (

        deployment[column]

        .fillna(0)

        .astype("int64")

    )


date_columns = [

    "first_feature_date",

    "latest_feature_date",

    "first_market_observation",

    "latest_market_observation",

    "latest_test_target"

]


for column in date_columns:

    deployment[column] = pd.to_datetime(

        deployment[column],

        errors="coerce"

    )


# Use the computer's local date.
# The result is a snapshot, not a live check.

as_of_date = pd.Timestamp.today().normalize()


deployment["assessment_date"] = as_of_date


deployment["market_data_age_days"] = (

    as_of_date

    - deployment["latest_market_observation"]

).dt.days


deployment["feature_data_age_days"] = (

    as_of_date

    - deployment["latest_feature_date"]

).dt.days


# =============================================
# EVALUATION SUPPORT
# =============================================

deployment["validation_supported"] = (

    deployment["validation_samples"]

    >= MIN_VALIDATION_SAMPLES

)


deployment["test_supported"] = (

    deployment["test_samples"]

    >= MIN_TEST_SAMPLES

)


def error_category(row):

    if not row["validation_supported"]:

        return "Insufficient validation"

    if not row["test_supported"]:

        return "Insufficient test evidence"

    mape = row["test_mape_pct"]

    if pd.isna(mape):

        return "Evaluation unavailable"

    if mape <= 10:

        return "Low observed error"

    if mape <= 20:

        return "Moderate observed error"

    if mape <= 35:

        return "High observed error"

    return "Very high observed error"


deployment["error_category"] = (

    deployment.apply(

        error_category,

        axis=1

    )

)


# =============================================
# FRESHNESS CHECK
# =============================================

def freshness_status(age):

    if pd.isna(age):

        return "Unavailable"

    if age < 0:

        return "Invalid future date"

    if age <= MAX_PRICE_AGE_DAYS:

        return "Recent"

    if age <= 30:

        return "Delayed"

    return "Outdated"


deployment["market_freshness"] = (

    deployment["market_data_age_days"]

    .apply(freshness_status)

)


deployment["feature_freshness"] = (

    deployment["feature_data_age_days"]

    .apply(freshness_status)

)


# =============================================
# EXPERIMENTAL FORECAST SCREENING
# =============================================

deployment["historical_demo_eligible"] = (

    deployment["validation_supported"]

    & deployment["test_supported"]

    & deployment["test_mape_pct"].notna()

    & (

        deployment["test_mape_pct"]

        <= MAX_ACCEPTABLE_MAPE

    )

    & (deployment["feature_records"] > 0)

)


deployment["recent_market_data"] = (

    deployment["market_freshness"]

    == "Recent"

)


deployment["recent_feature_data"] = (

    deployment["feature_freshness"]

    == "Recent"

)


# These are historical demonstration profiles.
# They are not independently approved models.

deployment["unit_verified"] = False

deployment["mapping_verified"] = False

deployment["independently_validated"] = False

deployment["production_approved"] = False

deployment["profitability_eligible"] = False


# =============================================
# FORECAST BLOCKERS
# =============================================

def collect_blockers(row):

    blockers = []

    if not row["validation_supported"]:

        blockers.append(
            "Insufficient validation"
        )

    if not row["test_supported"]:

        blockers.append(
            "Insufficient test evidence"
        )

    if pd.isna(row["test_mape_pct"]):

        blockers.append(
            "Test evaluation unavailable"
        )

    elif row["test_mape_pct"] > MAX_ACCEPTABLE_MAPE:

        blockers.append(
            "High historical prediction error"
        )

    if row["market_freshness"] != "Recent":

        blockers.append(
            "Market data not recent"
        )

    if row["feature_freshness"] != "Recent":

        blockers.append(
            "Forecast features not recent"
        )

    if not row["unit_verified"]:

        blockers.append(
            "Price unit unverified"
        )

    if not row["mapping_verified"]:

        blockers.append(
            "Market identity unverified"
        )

    if not row["independently_validated"]:

        blockers.append(
            "Independent validation pending"
        )

    return " | ".join(blockers)


deployment["forecast_blockers"] = (

    deployment.apply(

        collect_blockers,

        axis=1

    )

)


deployment["deployment_status"] = np.where(

    deployment["historical_demo_eligible"],

    "Historical demonstration only",

    "Forecast withheld"

)


# =============================================
# BUILD HORIZON SUMMARY
# =============================================

horizon_summary = (

    deployment.groupby("horizon_days")

    .agg(

        registry_profiles=(
            "series_id", "count"
        ),

        validation_supported=(
            "validation_supported", "sum"
        ),

        test_supported=(
            "test_supported", "sum"
        ),

        historical_demo_eligible=(
            "historical_demo_eligible", "sum"
        ),

        recent_market_profiles=(
            "recent_market_data", "sum"
        ),

        recent_feature_profiles=(
            "recent_feature_data", "sum"
        ),

        production_approved=(
            "production_approved", "sum"
        )

    )

    .reset_index()

)


# =============================================
# DISTRICT COVERAGE
# =============================================

district_summary = (

    deployment.groupby("district_name")

    .agg(

        registry_profiles=(
            "series_id", "count"
        ),

        commodities=(
            "commodity_id", "nunique"
        ),

        historical_demo_eligible=(
            "historical_demo_eligible", "sum"
        ),

        recent_market_profiles=(
            "recent_market_data", "sum"
        ),

        production_approved=(
            "production_approved", "sum"
        )

    )

    .reset_index()

)


all_districts = con.execute("""
    SELECT DISTINCT district_name

    FROM unified

    ORDER BY district_name
""").df()


district_summary = all_districts.merge(

    district_summary,

    on="district_name",

    how="left"

).fillna(0)


for column in district_summary.columns:

    if column != "district_name":

        district_summary[column] = (

            district_summary[column]

            .astype(int)

        )


# =============================================
# COMMODITY COVERAGE
# =============================================

commodity_summary = (

    deployment.groupby([

        "commodity_id",

        "display_name"

    ])

    .agg(

        districts=(
            "district_name", "nunique"
        ),

        registry_profiles=(
            "series_id", "count"
        ),

        historical_demo_eligible=(
            "historical_demo_eligible", "sum"
        ),

        production_approved=(
            "production_approved", "sum"
        )

    )

    .reset_index()

)


# =============================================
# ERROR AND FRESHNESS REPORTS
# =============================================

error_summary = (

    deployment.groupby([

        "horizon_days",

        "error_category"

    ])

    .size()

    .reset_index(name="profiles")

)


freshness_summary = (

    deployment.groupby([

        "market_freshness",

        "feature_freshness"

    ])

    .size()

    .reset_index(name="profiles")

)


demo_registry = deployment[

    deployment["historical_demo_eligible"]

].copy()


# =============================================
# SAVE OUTPUT REPORTS
# =============================================

reports = {

    "mandi_deployment_registry.csv":
        deployment,

    "historical_demo_registry.csv":
        demo_registry,

    "deployment_horizon_summary.csv":
        horizon_summary,

    "deployment_district_coverage.csv":
        district_summary,

    "deployment_commodity_coverage.csv":
        commodity_summary,

    "deployment_error_summary.csv":
        error_summary,

    "deployment_freshness_summary.csv":
        freshness_summary

}


for filename, report in reports.items():

    report.to_csv(

        OUTPUT / filename,

        index=False

    )


# =============================================
# SAVE PARQUET REGISTRY
# =============================================

con.register(

    "deployment_df",

    deployment

)


parquet_path = (

    OUTPUT /

    "mandi_deployment_registry.parquet"

)


con.execute(f"""
    COPY deployment_df

    TO '{sql_path(parquet_path)}'

    (FORMAT PARQUET, COMPRESSION ZSTD)
""")


con.unregister("deployment_df")


# =============================================
# SAVE DEPLOYMENT METADATA
# =============================================

metadata = {

    "engine_name":

        "Karnataka Hybrid Mandi Forecasting Engine",

    "registry_version":

        "experimental_deployment_v1",

    "assessment_date":

        as_of_date.strftime("%Y-%m-%d"),

    "registry_profiles":

        int(len(deployment)),

    "historical_demo_profiles":

        int(len(demo_registry)),

    "minimum_validation_samples":

        MIN_VALIDATION_SAMPLES,

    "minimum_test_samples":

        MIN_TEST_SAMPLES,

    "maximum_screening_mape":

        MAX_ACCEPTABLE_MAPE,

    "maximum_price_age_days":

        MAX_PRICE_AGE_DAYS,

    "forecast_horizons":

        HORIZONS,

    "price_unit":

        "Unknown",

    "unit_verified":

        False,

    "independently_validated":

        False,

    "production_approved":

        False,

    "live_feature_generation_ready":

        False

}


with open(

    OUTPUT / "deployment_metadata.json",

    "w",

    encoding="utf-8"

) as file:

    json.dump(

        metadata,

        file,

        indent=4

    )


# =============================================
# PRINT REPORTS
# =============================================

print("\n" + "=" * 75)

print("FORECAST HORIZON AVAILABILITY")

print("=" * 75)

print(
    horizon_summary.to_string(index=False)
)


print("\n" + "=" * 75)

print("DISTRICT DEPLOYMENT COVERAGE")

print("=" * 75)

print(
    district_summary.to_string(index=False)
)


print("\n" + "=" * 75)

print("HISTORICAL ERROR CATEGORIES")

print("=" * 75)

print(
    error_summary.to_string(index=False)
)


print("\n" + "=" * 75)

print("MARKET AND FEATURE FRESHNESS")

print("=" * 75)

print(
    freshness_summary.to_string(index=False)
)


print("\n" + "=" * 75)

print("FINAL DEPLOYMENT REGISTRY SUMMARY")

print("=" * 75)


print(
    "Assessment date:",
    as_of_date.date()
)

print(
    "Total registry profiles:",
    f"{len(deployment):,}"
)

print(
    "Historical test predictions:",
    f"{len(test):,}"
)

print(
    "Districts listed:",
    len(district_summary)
)

print(
    "Historical demonstration profiles:",
    f"{len(demo_registry):,}"
)

print(
    "Districts with historical demo support:",
    demo_registry["district_name"].nunique()
)

print(
    "Commodities with historical demo support:",
    demo_registry["commodity_id"].nunique()
)

print(
    "Recent market profiles:",
    int(deployment["recent_market_data"].sum())
)

print(
    "Recent feature profiles:",
    int(deployment["recent_feature_data"].sum())
)

print("Verified price units: 0")

print("Production-approved profiles: 0")

print("Independent validation: Pending")

print("Live feature generation: Pending")

print("New models trained: 0")

print("Original datasets modified: 0")


print("\nReports saved to:")

print(OUTPUT.resolve())


con.close()


print("\n" + "=" * 75)

print("DEPLOYMENT REGISTRY PREPARATION COMPLETED")

print("=" * 75)
