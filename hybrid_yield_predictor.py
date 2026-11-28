import json
import joblib
import pandas as pd
import math

from pathlib import Path
from functools import lru_cache


# =====================================================
# CONFIGURATION
# =====================================================

ROOT = Path(__file__).resolve().parent

ADVANCED_DIR = ROOT / "ml" / "advanced_artifacts"

CROP_DIR = ROOT / "ml" / "crop_specific_artifacts"

DATASET = (
    ROOT / "ml" / "datasets"
    / "karnataka_yield_baseline_training.csv"
)

HECTARES_PER_ACRE = 0.404685642

TARGET = "yield_tonnes_per_hectare"


# =====================================================
# LOAD MODELS AND DATA
# =====================================================

preseason_model = joblib.load(
    ADVANCED_DIR / "preseason_yield_model.joblib"
)

with open(
    CROP_DIR / "crop_model_registry.json",
    encoding="utf-8"
) as file:

    crop_registry = json.load(file)


historical_data = pd.read_csv(DATASET)

# Match the evaluated model training cutoff
historical_data = historical_data[
    historical_data["year_start"] <= 2020
].copy()


@lru_cache(maxsize=16)
def load_crop_model(filename):

    return joblib.load(
        CROP_DIR / filename
    )


# =====================================================
# NORMALIZE INPUTS
# =====================================================

def normalize_input(value, available_values):

    lookup = {
        str(item).strip().casefold(): item
        for item in available_values
    }

    return lookup.get(
        str(value).strip().casefold()
    )


# =====================================================
# PRE-SEASON PREDICTION
# =====================================================

def predict_preseason(district, crop, season):

    key = (district, crop, season)

    value = preseason_model[
        "district_crop_season"
    ].get(key)

    if value is not None:

        return float(value), "District-Crop-Season"

    value = preseason_model[
        "crop_season"
    ].get((crop, season))

    if value is not None:

        return float(value), "Crop-Season"

    value = preseason_model[
        "crop"
    ].get(crop)

    if value is not None:

        return float(value), "Crop-Level"

    # Never use a global median across unrelated crops
    return None, "Unavailable"


# =====================================================
# CROP-SPECIFIC PREDICTION
# =====================================================

def predict_crop_specific(
    district, crop, season, year
):

    metadata = crop_registry.get(crop)

    if not metadata:

        return None

    if metadata["status"] != "evaluated":

        return None

    if district not in metadata["supported_districts"]:

        return None

    if season not in metadata["supported_seasons"]:

        return None

    algorithm = metadata["algorithm"]

    model = load_crop_model(
        metadata["model_file"]
    )

    if algorithm in [
        "HistoricalMedian",
        "RecentMedian"
    ]:

        prediction = model[
            "district_season"
        ].get((district, season))

        # Avoid silent fallback
        if prediction is None:

            return None

    else:

        features = pd.DataFrame([{
            "district_name": district,
            "season": season,
            "year_start": year
        }])

        prediction = model.predict(features)[0]

    prediction = float(prediction)

    if not math.isfinite(prediction):

        return None

    return {
        "algorithm": algorithm,

        "yield_tonnes_per_hectare": round(
            max(prediction, 0), 4
        ),

        "test_wape": metadata[
            "test_metrics"
        ]["WAPE"]
    }


# =====================================================
# HISTORICAL DATA SUPPORT
# =====================================================

def get_data_support(district, crop, season):

    records = historical_data[
        (historical_data["district_name"] == district)
        & (historical_data["crop_name"] == crop)
        & (historical_data["season"] == season)
    ]

    years = int(
        records["year_start"].nunique()
    )

    if years >= 10:

        support = "Strong historical coverage"

    elif years >= 5:

        support = "Moderate historical coverage"

    elif years > 0:

        support = "Limited historical coverage"

    else:

        support = "No local historical coverage"

    return {
        "historical_records": len(records),

        "historical_years": years,

        "data_support": support,

        "latest_historical_year": (
            int(records["year_start"].max())
            if not records.empty
            else None
        )
    }


# =====================================================
# HYBRID PREDICTION ENGINE
# =====================================================

def predict_yield(
    district,
    crop,
    season,
    year,
    area_acres
):

    area_acres = float(area_acres)

    if not math.isfinite(area_acres) or area_acres <= 0:

        return {
            "success": False,
            "message": "Farm area must be positive."
        }

    if year <= 2020:

        return {
            "success": False,
            "message": "Prediction year must be after 2020."
        }

    district = normalize_input(
        district,
        historical_data["district_name"].unique()
    )

    crop = normalize_input(
        crop,
        historical_data["crop_name"].unique()
    )

    season = normalize_input(
        season,
        historical_data["season"].unique()
    )

    if not district or not crop or not season:

        return {
            "success": False,
            "message": "Unsupported district, crop or season."
        }

    support = get_data_support(
        district, crop, season
    )

    if crop in ["Mesta", "Cashewnut"]:

        return {
            "success": False,
            "message": "Crop requires additional data verification."
        }

    if support["historical_years"] == 0:

        return {
            "success": False,
            "message": "No historical data for this district, crop and season.",
            **support
        }

    predicted_yield, prediction_level = predict_preseason(
        district, crop, season
    )

    if predicted_yield is None:

        return {
            "success": False,
            "message": "No validated pre-season estimate available."
        }

    if not math.isfinite(predicted_yield):

        return {
            "success": False,
            "message": "Invalid model prediction."
        }

    predicted_yield = max(predicted_yield, 0)

    alternative = predict_crop_specific(
        district, crop, season, year
    )

    area_hectares = (
        area_acres * HECTARES_PER_ACRE
    )

    yield_per_acre = (
        predicted_yield * HECTARES_PER_ACRE
    )

    total_production = (
        predicted_yield * area_hectares
    )

    warnings = [
        "Prediction is based on historical district-level yields.",
        "Live weather and farm-level soil measurements are not included.",
        "Model training data ends in 2020."
    ]

    if support["historical_years"] < 5:

        warnings.append(
            "Limited local historical records."
        )

    if prediction_level != "District-Crop-Season":

        warnings.append(
            "Prediction uses a broader historical fallback."
        )

    return {
        "success": True,

        "input": {
            "district": district,
            "crop": crop,
            "season": season,
            "year": year,
            "area_acres": area_acres,
            "area_hectares": round(
                area_hectares, 4
            )
        },

        "prediction": {
            "yield_tonnes_per_hectare": round(
                predicted_yield, 4
            ),

            "yield_tonnes_per_acre": round(
                yield_per_acre, 4
            ),

            "yield_kg_per_acre": round(
                yield_per_acre * 1000, 2
            ),

            "total_production_tonnes": round(
                total_production, 4
            ),

            "total_production_kg": round(
                total_production * 1000, 2
            )
        },

        "model": {
            "selected_model": "Pre-season HistoricalMedian",
            "prediction_level": prediction_level,
            "training_end_year": 2020,
            "crop_specific_comparison": alternative
        },

        "reliability": support,

        "warnings": warnings
    }


# =====================================================
# TEST PREDICTIONS
# =====================================================

if __name__ == "__main__":

    print("=" * 75)
    print("HYBRID CROP YIELD PREDICTION ENGINE")
    print("=" * 75)

    test_cases = [
        ("Bidar", "Rice", "Kharif", 2026, 5),

        ("Bidar", "Tur", "Kharif", 2026, 3),

        ("Shivamogga", "Maize", "Kharif", 2026, 2),

        ("Raichur", "Rice", "Rabi", 2026, 4),

        ("Dakshina Kannada", "Arecanut", "Whole Year", 2026, 2),

        ("Mandya", "Sugarcane", "Whole Year", 2026, 5),

        ("Vijayanagara", "Maize", "Kharif", 2026, 3),

        ("Kodagu", "Cashewnut", "Whole Year", 2026, 2)
    ]

    for district, crop, season, year, area in test_cases:

        print("\n" + "-" * 75)

        print(
            f"{district} | {crop} | {season} | {area} acres"
        )

        result = predict_yield(
            district,
            crop,
            season,
            year,
            area
        )

        print(
            json.dumps(
                result,
                indent=4,
                allow_nan=False
            )
        )

    print("\n" + "=" * 75)
    print("HYBRID PREDICTION TEST COMPLETED")
    print("=" * 75)