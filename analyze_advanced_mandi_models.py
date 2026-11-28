
from pathlib import Path
import importlib

try:
    duckdb = importlib.import_module("duckdb")
except ModuleNotFoundError as exc:
    raise ModuleNotFoundError(
        "The 'duckdb' package is required. Install it with: pip install duckdb"
    ) from exc

import pandas as pd
import numpy as np


ROOT = Path(__file__).resolve().parent

ARTIFACTS = ROOT / "ml" / "market_price_artifacts"

OUTPUT = ARTIFACTS / "performance_analysis"

OUTPUT.mkdir(parents=True, exist_ok=True)

HORIZONS = [7, 15, 30]

MIN_EVALUATION_SAMPLES = 30


print("=" * 75)
print("ADVANCED MANDI MODEL PERFORMANCE ANALYSIS")
print("=" * 75)


# =============================================
# LOAD TEST PREDICTIONS
# =============================================

con = duckdb.connect()

con.execute("SET memory_limit = '1GB'")
con.execute("SET threads = 2")

frames = []

for horizon in HORIZONS:

    path = (
        ARTIFACTS /
        f"advanced_test_predictions_{horizon}d.parquet"
    )

    if not path.exists():
        raise FileNotFoundError(path)

    df = con.read_parquet(
        path.as_posix()
    ).df()

    if df.empty:
        raise ValueError(
            f"No predictions for {horizon} days"
        )

    frames.append(df)

    print(
        f"{horizon}-day test samples:",
        f"{len(df):,}"
    )


data = pd.concat(
    frames,
    ignore_index=True
)


# =============================================
# VALIDATE TEST DATA
# =============================================

required_columns = [

    "horizon_days",
    "series_id",
    "district_name",
    "market_id",
    "market_name",
    "commodity_id",
    "display_name",
    "variety",
    "grade",
    "arrival_date",
    "forecast_target_date",
    "modal_price",
    "actual_price",
    "predicted_price",
    "baseline_price",
    "selected_model"

]

missing_columns = [

    column
    for column in required_columns
    if column not in data.columns

]

if missing_columns:

    raise ValueError(
        f"Missing columns: {missing_columns}"
    )


price_columns = [

    "modal_price",
    "actual_price",
    "predicted_price",
    "baseline_price"

]

for column in price_columns:

    values = pd.to_numeric(
        data[column],
        errors="coerce"
    )

    if not np.isfinite(values).all():

        raise ValueError(
            f"Invalid values in {column}"
        )

    if (values <= 0).any():

        raise ValueError(
            f"Non-positive prices in {column}"
        )

    data[column] = values


data["arrival_date"] = pd.to_datetime(
    data["arrival_date"]
)

data["forecast_target_date"] = pd.to_datetime(
    data["forecast_target_date"]
)


actual_horizon = (

    data["forecast_target_date"]

    - data["arrival_date"]

).dt.days


if not actual_horizon.eq(
    data["horizon_days"]
).all():

    raise ValueError(
        "Incorrect forecast horizon detected."
    )


duplicate_keys = data.duplicated(

    subset=[

        "horizon_days",
        "series_id",
        "arrival_date"

    ]

).sum()


if duplicate_keys:

    raise ValueError(
        f"Duplicate prediction keys: {duplicate_keys}"
    )


print("\nTotal test predictions:", f"{len(data):,}")

print("Duplicate prediction keys:", duplicate_keys)


# =============================================
# CALCULATE INDIVIDUAL ERRORS
# =============================================

data["model_absolute_error"] = (

    data["actual_price"]

    - data["predicted_price"]

).abs()


data["baseline_absolute_error"] = (

    data["actual_price"]

    - data["baseline_price"]

).abs()


data["model_ape"] = (

    100 * data["model_absolute_error"]

    / data["actual_price"]

)


data["baseline_ape"] = (

    100 * data["baseline_absolute_error"]

    / data["actual_price"]

)


data["model_squared_error"] = (

    data["actual_price"]

    - data["predicted_price"]

) ** 2


data["baseline_squared_error"] = (

    data["actual_price"]

    - data["baseline_price"]

) ** 2


data["model_won"] = (

    data["model_absolute_error"]

    < data["baseline_absolute_error"]

)


data["model_direction_correct"] = (

    np.sign(

        data["actual_price"]

        - data["modal_price"]

    )

    == np.sign(

        data["predicted_price"]

        - data["modal_price"]

    )

)


data["baseline_direction_correct"] = (

    np.sign(

        data["actual_price"]

        - data["modal_price"]

    )

    == np.sign(

        data["baseline_price"]

        - data["modal_price"]

    )

)


# =============================================
# GROUP PERFORMANCE FUNCTION
# =============================================

def summarize(group_columns):

    records = []

    for keys, group in data.groupby(

        group_columns,

        dropna=False

    ):

        if not isinstance(keys, tuple):

            keys = (keys,)

        model_mape = group["model_ape"].mean()

        baseline_mape = group["baseline_ape"].mean()

        model_mae = (
            group["model_absolute_error"].mean()
        )

        baseline_mae = (
            group["baseline_absolute_error"].mean()
        )

        actual_sum = group["actual_price"].sum()

        samples = len(group)

        improvement = (

            100 * (baseline_mape - model_mape)

            / baseline_mape

            if baseline_mape > 0

            else np.nan

        )


        # Provisional error screening.
        # These are not calibrated confidence levels.

        if samples < MIN_EVALUATION_SAMPLES:

            error_category = (
                "Insufficient evaluation samples"
            )

        elif model_mape <= 10:

            error_category = "Low observed error"

        elif model_mape <= 20:

            error_category = "Moderate observed error"

        elif model_mape <= 35:

            error_category = "High observed error"

        else:

            error_category = "Very high observed error"


        if samples < MIN_EVALUATION_SAMPLES:

            comparison_status = (
                "Insufficient evidence"
            )

        elif model_mape < baseline_mape:

            comparison_status = (
                "Advanced model outperformed baseline"
            )

        elif model_mape > baseline_mape:

            comparison_status = (
                "Baseline outperformed advanced model"
            )

        else:

            comparison_status = "Equal MAPE"


        result = dict(
            zip(group_columns, keys)
        )

        result.update({

            "samples": samples,

            "districts":
                group["district_name"].nunique(),

            "commodities":
                group["commodity_id"].nunique(),

            "series":
                group["series_id"].nunique(),

            "model_mae": model_mae,

            "baseline_mae": baseline_mae,

            "model_rmse": np.sqrt(
                group["model_squared_error"].mean()
            ),

            "baseline_rmse": np.sqrt(
                group["baseline_squared_error"].mean()
            ),

            "model_mape_pct": model_mape,

            "baseline_mape_pct": baseline_mape,

            "model_wape_pct":

                100 *
                group["model_absolute_error"].sum()
                / actual_sum,

            "baseline_wape_pct":

                100 *
                group["baseline_absolute_error"].sum()
                / actual_sum,

            "mape_improvement_pct": improvement,

            "median_ape_pct":
                group["model_ape"].median(),

            "p90_ape_pct":
                group["model_ape"].quantile(0.90),

            "maximum_ape_pct":
                group["model_ape"].max(),

            "model_win_rate_pct":

                100 * group["model_won"].mean(),

            "model_direction_accuracy_pct":

                100 *
                group["model_direction_correct"].mean(),

            "baseline_direction_accuracy_pct":

                100 *
                group["baseline_direction_correct"].mean(),

            "first_test_origin":
                group["arrival_date"].min(),

            "latest_test_origin":
                group["arrival_date"].max(),

            "latest_test_target":
                group["forecast_target_date"].max(),

            "error_category": error_category,

            "comparison_status": comparison_status,

            "unit_verified": False,

            "production_approved": False

        })

        records.append(result)

    return pd.DataFrame(records)


# =============================================
# GENERATE PERFORMANCE REPORTS
# =============================================

print("\nGenerating performance reports...")


overall = summarize([

    "horizon_days"

])


district = summarize([

    "horizon_days",

    "district_name"

])


commodity = summarize([

    "horizon_days",

    "commodity_id",

    "display_name"

])


district_commodity = summarize([

    "horizon_days",

    "district_name",

    "commodity_id",

    "display_name"

])


series = summarize([

    "horizon_days",

    "series_id",

    "district_name",

    "market_id",

    "market_name",

    "commodity_id",

    "display_name",

    "variety",

    "grade"

])


# =============================================
# SERIES ERROR DISTRIBUTION
# =============================================

error_summary = (

    series.groupby(

        ["horizon_days", "error_category"]

    )

    .size()

    .reset_index(name="series_count")

)


comparison_summary = (

    series.groupby(

        ["horizon_days", "comparison_status"]

    )

    .size()

    .reset_index(name="series_count")

)


# =============================================
# IDENTIFY WORST PREDICTIONS
# =============================================

worst_predictions = (

    data.sort_values(

        "model_ape",

        ascending=False

    )

    .groupby("horizon_days")

    .head(50)

)


# =============================================
# SAVE REPORTS
# =============================================

reports = {

    "overall_performance.csv":
        overall,

    "district_performance.csv":
        district,

    "commodity_performance.csv":
        commodity,

    "district_commodity_performance.csv":
        district_commodity,

    "individual_series_performance.csv":
        series,

    "series_error_category_summary.csv":
        error_summary,

    "series_model_comparison_summary.csv":
        comparison_summary,

    "worst_test_predictions.csv":
        worst_predictions

}


for filename, report in reports.items():

    report.to_csv(

        OUTPUT / filename,

        index=False

    )


# =============================================
# PRINT OVERALL PERFORMANCE
# =============================================

print("\n" + "=" * 75)
print("OVERALL MODEL PERFORMANCE")
print("=" * 75)


columns = [

    "horizon_days",

    "samples",

    "model_mape_pct",

    "baseline_mape_pct",

    "mape_improvement_pct",

    "median_ape_pct",

    "p90_ape_pct",

    "model_win_rate_pct",

    "model_direction_accuracy_pct"

]


print(

    overall[columns]

    .round(4)

    .to_string(index=False)

)


# =============================================
# PRINT COMMODITY PERFORMANCE
# =============================================

for horizon in HORIZONS:

    subset = commodity[

        (commodity["horizon_days"] == horizon)

        &

        (
            commodity["samples"]
            >= MIN_EVALUATION_SAMPLES
        )

    ]


    columns = [

        "display_name",

        "samples",

        "districts",

        "model_mape_pct",

        "baseline_mape_pct",

        "mape_improvement_pct"

    ]


    print("\n" + "=" * 75)

    print(f"{horizon}-DAY BEST 10 COMMODITIES")

    print("=" * 75)


    print(

        subset.sort_values(

            "model_mape_pct"

        )[columns]

        .head(10)

        .round(4)

        .to_string(index=False)

    )


    print("\n" + "=" * 75)

    print(f"{horizon}-DAY WORST 10 COMMODITIES")

    print("=" * 75)


    print(

        subset.sort_values(

            "model_mape_pct",

            ascending=False

        )[columns]

        .head(10)

        .round(4)

        .to_string(index=False)

    )


# =============================================
# DISTRICT PERFORMANCE
# =============================================

print("\n" + "=" * 75)
print("7-DAY DISTRICT PERFORMANCE")
print("=" * 75)


district_columns = [

    "district_name",

    "samples",

    "commodities",

    "model_mape_pct",

    "baseline_mape_pct",

    "mape_improvement_pct",

    "error_category"

]


print(

    district[

        district["horizon_days"] == 7

    ]

    .sort_values("model_mape_pct")

    [district_columns]

    .round(4)

    .to_string(index=False)

)


# =============================================
# SERIES ERROR CATEGORY SUMMARY
# =============================================

print("\n" + "=" * 75)
print("INDIVIDUAL SERIES ERROR CATEGORIES")
print("=" * 75)


print(
    error_summary.to_string(index=False)
)


# =============================================
# MODEL VS BASELINE SUMMARY
# =============================================

print("\n" + "=" * 75)
print("ADVANCED MODEL VS BASELINE BY SERIES")
print("=" * 75)


print(
    comparison_summary.to_string(index=False)
)


# =============================================
# MACRO-AVERAGE SERIES MAPE
# =============================================

print("\n" + "=" * 75)
print("EQUAL-WEIGHT SERIES PERFORMANCE")
print("=" * 75)


supported = series[

    series["samples"] >= MIN_EVALUATION_SAMPLES

]


macro_summary = (

    supported.groupby("horizon_days")

    .agg(

        evaluated_series=("series_id", "count"),

        macro_model_mape=("model_mape_pct", "mean"),

        macro_baseline_mape=("baseline_mape_pct", "mean")

    )

    .reset_index()

)


macro_summary.to_csv(

    OUTPUT / "macro_series_performance.csv",

    index=False

)


print(

    macro_summary.round(4)

    .to_string(index=False)

)


# =============================================
# FINAL SUMMARY
# =============================================

print("\n" + "=" * 75)
print("FINAL PERFORMANCE ANALYSIS SUMMARY")
print("=" * 75)


print("Total test predictions:", f"{len(data):,}")

print("Forecast horizons:", data["horizon_days"].nunique())

print("Districts evaluated:", data["district_name"].nunique())

print("Commodities evaluated:", data["commodity_id"].nunique())

print("District-horizon profiles:", len(district))

print("Commodity-horizon profiles:", len(commodity))

print("District-commodity-horizon profiles:", len(district_commodity))

print("Individual series-horizon profiles:", len(series))

print("Minimum evaluation samples:", MIN_EVALUATION_SAMPLES)

print("New models trained: 0")

print("Model selection changed: No")

print("Verified price units: 0")

print("Production forecasting approved: No")

print("\nReports saved to:")

print(OUTPUT.resolve())

con.close()

print("\n" + "=" * 75)
print("ADVANCED PERFORMANCE ANALYSIS COMPLETED")
print("=" * 75)
