from datetime import date
import math

from app.ml.deployment_yield_predictor import (
    get_available_districts,
    get_available_crops,
    get_available_seasons,
    predict_deployment_yield,
    normalize_input,
    load_deployment_model,
)


def generate_advanced_recommendations(
    district,
    season,
    area_acres,
    year=None,
    limit=5,
):
    model = load_deployment_model()

    district = normalize_input(
        district,
        get_available_districts()
    )

    if district is None:
        raise ValueError("Invalid Karnataka district.")

    season = normalize_input(
        season,
        ["Kharif", "Rabi", "Summer", "Whole Year"]
    )

    if season is None:
        raise ValueError("Invalid agricultural season.")

    area_acres = float(area_acres)

    if not math.isfinite(area_acres) or area_acres <= 0:
        raise ValueError("Farm area must be positive.")

    if year is None:
        year = date.today().year

    if (
        isinstance(year, bool)
        or not isinstance(year, int)
        or year <= model["training_end_year"]
    ):
        raise ValueError("Invalid prediction year.")

    candidates = []

    for crop in get_available_crops(district):

        seasons = get_available_seasons(
            district,
            crop
        )

        if season not in seasons:
            continue

        result = predict_deployment_yield(
            district=district,
            crop=crop,
            season=season,
            year=year,
            area_acres=area_acres,
        )

        if not result.get("success"):
            continue

        prediction = result["prediction"]
        reliability = result["reliability"]

        if prediction["yield_tonnes_per_hectare"] <= 0:
            continue

        historical_years = reliability["historical_years"]
        recent_years = reliability["recent_years"]
        latest_year = reliability["latest_historical_year"]

        # Heuristic historical data support score
        recent_score = min(recent_years / 5, 1) * 50

        coverage_score = (
            min(historical_years / 15, 1) * 30
        )

        freshness_score = max(
            0,
            1 - max(year - latest_year, 0) / 10
        ) * 20

        score = round(
            recent_score
            + coverage_score
            + freshness_score,
            2
        )

        reasons = [
            f"Historically cultivated in {district}.",
            f"Historical records available for {season}.",
            f"{historical_years} historical years available.",
            f"{recent_years} records by year in the recent training window.",
        ]

        candidates.append({
            "crop_name": crop,

            "recommendation_score": score,

            "score_type": "Historical data support",

            "score_factors": {
                "recent_coverage": round(recent_score, 2),
                "historical_coverage": round(coverage_score, 2),
                "data_freshness": round(freshness_score, 2),
            },

            "yield_tonnes_per_hectare":
                prediction["yield_tonnes_per_hectare"],

            "yield_kg_per_acre":
                prediction["yield_kg_per_acre"],

            "total_production_kg":
                prediction["total_production_kg"],

            "total_production_tonnes":
                prediction["total_production_tonnes"],

            "total_production_quintals":
                prediction["total_production_quintals"],

            "historical_years": historical_years,
            "recent_years": recent_years,
            "latest_historical_year": latest_year,

            "data_support": reliability["data_support"],

            "recommendation_reasons": reasons,

            "prediction_method": result["model"]["method"],

            "expected_market_price": None,
            "expected_profit": None,

            "warnings": result["warnings"],
        })

    candidates.sort(
        key=lambda item: (
            -item["recommendation_score"],
            -item["recent_years"],
            -item["historical_years"],
            item["crop_name"],
        )
    )

    recommendations = candidates[:limit]

    for rank, item in enumerate(
        recommendations,
        start=1
    ):
        item["recommendation_rank"] = rank

    return {
        "success": True,

        "state": "Karnataka",
        "district": district,
        "season": season,
        "year": year,
        "area_acres": area_acres,

        "total_eligible_crops": len(candidates),
        "total_recommendations": len(recommendations),

        "recommendation_basis":
            "District, season and historical yield data support",

        "uses_live_weather": False,
        "uses_farm_soil_data": False,
        "profitability_verified": False,

        "recommendations": recommendations,

        "warnings": [
            "Rankings represent historical data support, not proven crop suitability.",
            "Farm-specific soil and weather suitability have not been evaluated.",
            "Market prices require unit verification.",
            "Profit can be calculated using farmer-entered assumptions.",
        ],
    }