import math
import joblib

from pathlib import Path
from functools import lru_cache


# =====================================================
# CONFIGURATION
# =====================================================

PROJECT_ROOT = Path(__file__).resolve().parents[3]

MODEL_PATH = (
    PROJECT_ROOT
    / "ml"
    / "deployment_artifacts"
    / "deployment_yield_model.joblib"
)

HECTARES_PER_ACRE = 0.404685642


# =====================================================
# LOAD DEPLOYMENT MODEL
# =====================================================

@lru_cache(maxsize=1)
def load_deployment_model():

    if not MODEL_PATH.exists():

        raise FileNotFoundError(
            f"Deployment model not found: {MODEL_PATH}"
        )

    return joblib.load(MODEL_PATH)


# =====================================================
# NORMALIZE INPUT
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
# GET AVAILABLE DISTRICTS
# =====================================================

def get_available_districts():

    model = load_deployment_model()

    return model["districts"]


# =====================================================
# GET AVAILABLE CROPS
# =====================================================

def get_available_crops(district=None):

    model = load_deployment_model()

    profiles = model["profiles"]

    if district is not None:

        district = normalize_input(
            district,
            model["districts"]
        )

        if district is None:

            return []

    crops = {
        key[1]
        for key, profile in profiles.items()
        if (
            district is None
            or key[0] == district
        )
        and profile["selected_yield"] is not None
    }

    return sorted(crops)


# =====================================================
# GET AVAILABLE SEASONS
# =====================================================

def get_available_seasons(district, crop):

    model = load_deployment_model()

    district = normalize_input(
        district,
        model["districts"]
    )

    crop = normalize_input(
        crop,
        model["crops"]
    )

    if district is None or crop is None:

        return []

    seasons = {
        key[2]
        for key, profile in model["profiles"].items()
        if key[0] == district
        and key[1] == crop
        and profile["selected_yield"] is not None
    }

    return sorted(seasons)


# =====================================================
# PREDICT CROP YIELD
# =====================================================

def predict_deployment_yield(
    district,
    crop,
    season,
    year,
    area_acres
):

    model = load_deployment_model()

    # Validate farm area

    try:

        area_acres = float(area_acres)

    except (TypeError, ValueError):

        return {
            "success": False,
            "message": "Invalid farm area."
        }

    if (
        not math.isfinite(area_acres)
        or area_acres <= 0
    ):

        return {
            "success": False,
            "message": "Farm area must be positive."
        }

    # Validate prediction year

    if (
        isinstance(year, bool)
        or not isinstance(year, int)
        or year <= model["training_end_year"]
    ):

        return {
            "success": False,
            "message": (
                "Prediction year must be an integer "
                "after the training end year."
            )
        }

    # Normalize district

    district = normalize_input(
        district,
        model["districts"]
    )

    if district is None:

        return {
            "success": False,
            "message": "Invalid Karnataka district."
        }

    # Normalize crop

    crop = normalize_input(
        crop,
        model["crops"]
    )

    if crop is None:

        return {
            "success": False,
            "message": "Unsupported crop."
        }

    # Normalize season

    season = normalize_input(
        season,
        [
            "Kharif",
            "Rabi",
            "Summer",
            "Whole Year"
        ]
    )

    if season is None:

        return {
            "success": False,
            "message": "Invalid agricultural season."
        }

    # Check restricted crops

    if crop in model["restricted_crops"]:

        return {
            "success": False,
            "message": "Crop requires data verification.",
            "reason": model["restricted_crops"][crop]
        }

    # Get local historical profile

    key = (district, crop, season)

    profile = model["profiles"].get(key)

    if profile is None:

        return {
            "success": False,
            "message": (
                "No historical data for this "
                "district, crop and season."
            )
        }

    # Check outdated historical data

    if profile["selected_yield"] is None:

        return {
            "success": False,
            "message": (
                "Historical records are too outdated "
                "to provide a current estimate."
            ),
            "latest_historical_year": (
                profile["latest_year"]
            )
        }

    # Get estimated yield

    yield_per_hectare = float(
        profile["selected_yield"]
    )

    if (
        not math.isfinite(yield_per_hectare)
        or yield_per_hectare < 0
    ):

        return {
            "success": False,
            "message": "Invalid historical yield value."
        }

    # Calculate production

    area_hectares = (
        area_acres * HECTARES_PER_ACRE
    )

    yield_per_acre = (
        yield_per_hectare * HECTARES_PER_ACRE
    )

    total_production = (
        yield_per_hectare * area_hectares
    )

    if not math.isfinite(total_production * 1000):

        return {
            "success": False,
            "message": "Farm area is too large."
        }

    # Data freshness

    years_since_latest_record = (
        year - profile["latest_year"]
    )

    # Prediction warnings

    warnings = [
        "Estimate is based on historical district-level yields.",
        "Live weather is not included.",
        "Farm-level soil measurements are not included.",
        "The selected year does not change the historical median.",
        "The deployment model has not been independently validated."
    ]

    if profile["recent_years"] < 3:

        warnings.append(
            "Limited recent historical coverage."
        )

    if years_since_latest_record >= 5:

        warnings.append(
            "Historical data may be outdated "
            "for the selected prediction year."
        )

    # Return prediction response

    return {
        "success": True,

        "input": {
            "state": "Karnataka",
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
                yield_per_hectare, 4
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
            ),

            "total_production_quintals": round(
                total_production * 10, 2
            )
        },

        "model": {
            "name": model["model_name"],
            "version": model["model_version"],
            "method": profile["method"],
            "training_end_year": (
                model["training_end_year"]
            ),
            "independently_validated": False,
            "uses_live_weather": False,
            "uses_farm_soil_data": False
        },

        "reliability": {
            "historical_years": (
                profile["historical_years"]
            ),

            "recent_years": (
                profile["recent_years"]
            ),

            "first_historical_year": (
                profile["first_year"]
            ),

            "latest_historical_year": (
                profile["latest_year"]
            ),

            "years_since_latest_record": (
                years_since_latest_record
            ),

            "data_support": (
                profile["data_support"]
            )
        },

        "warnings": warnings
    }