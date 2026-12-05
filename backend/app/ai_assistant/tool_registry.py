from datetime import date, timedelta
import logging
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError
from sqlalchemy.orm import Session

from app.ml.deployment_yield_predictor import (
    get_available_crops,
    get_available_districts,
    get_available_seasons,
    predict_deployment_yield,
)
from app.services.advanced_crop_recommendation import (
    generate_advanced_recommendations,
)
from app.services.advanced_market_service import (
    get_available_markets,
    get_historical_market_prices,
    get_latest_market_prices,
    get_market_commodities,
    get_market_districts,
    get_market_varieties,
)
from app.services.nearest_mandi_service import nearest_markets
from app.services.weather_service import (
    WeatherProviderError,
    get_current_weather,
    get_weather_outlook,
)

logger = logging.getLogger(__name__)


class ToolInput(BaseModel):
    model_config = ConfigDict(extra="forbid")


class OptionsInput(ToolInput):
    district: str | None = Field(default=None, max_length=100)
    crop: str | None = Field(default=None, max_length=100)


class RecommendationInput(ToolInput):
    district: str = Field(min_length=1, max_length=100)
    season: str = Field(min_length=1, max_length=45)
    area_acres: float = Field(gt=0, le=100000)


class YieldInput(RecommendationInput):
    crop: str = Field(min_length=1, max_length=150)


class MarketInput(ToolInput):
    district: str = Field(min_length=1, max_length=100)
    commodity: str = Field(min_length=1, max_length=150)
    mode: Literal["latest", "history"] = "latest"
    market: str | None = Field(default=None, max_length=150)
    start_date: str | None = Field(default=None, max_length=10)
    end_date: str | None = Field(default=None, max_length=10)


class MarketForecastInput(ToolInput):
    district: str = Field(min_length=1, max_length=100)
    commodity: str = Field(min_length=1, max_length=150)
    market: str | None = Field(default=None, max_length=150)
    horizon_days: int | None = Field(default=None, ge=7, le=30)


class CompareCropsInput(RecommendationInput):
    crops: list[str] = Field(min_length=2, max_length=5)


class NavigationInput(ToolInput):
    page: Literal[
        "dashboard",
        "farm-planner",
        "crop-recommendation",
        "yield-prediction",
        "market-price",
        "nearby-mandis",
        "weather",
        "prediction-history",
        "settings",
        "farmer-tools",
    ]


FUNCTION_DECLARATIONS = [
    {
        "name": "get_available_options",
        "description": "Get canonical Karnataka districts, crops for a district, or seasons for a district and crop. Use this to validate names before predictions.",
        "parameters": OptionsInput.model_json_schema(),
    },
    {
        "name": "get_crop_recommendations",
        "description": "Retrieve the actual historical-data-based crop recommendation results. District, season and farm area are required; ask a follow-up when missing.",
        "parameters": RecommendationInput.model_json_schema(),
    },
    {
        "name": "predict_crop_yield",
        "description": "Run the existing district-level crop yield model. Do not estimate yield yourself. Crop, district, season and area are required.",
        "parameters": YieldInput.model_json_schema(),
    },
    {
        "name": "get_mandi_prices",
        "description": "Retrieve actual synchronized mandi observations or historical prices. Use mode latest for the most recent stored observation, or history with optional ISO dates. Do not call latest observations live unless their date is current.",
        "parameters": MarketInput.model_json_schema(),
    },
    {
        "name": "predict_market_price",
        "description": "Use the existing trained market price forecast for a supported commodity and market. Returns only model-produced supported forecast horizons and limitations.",
        "parameters": MarketForecastInput.model_json_schema(),
    },
    {
        "name": "compare_crops",
        "description": "Compare actual yield-model outputs for 2 to 5 crops using the same district, season and area. This is not a profit comparison.",
        "parameters": CompareCropsInput.model_json_schema(),
    },
    {
        "name": "get_weather_information",
        "description": "Get actual current weather and available forecast for the farmer's location, if device coordinates were shared with the app. No coordinates are passed to you.",
        "parameters": {"type": "object", "properties": {}},
    },
    {
        "name": "get_nearest_mandis",
        "description": "Find nearby markets using the location already shared with AgriPredict. If location permission was not granted, ask the farmer to enable it. Never estimate distance.",
        "parameters": {"type": "object", "properties": {}},
    },
    {
        "name": "get_soil_testing_guidance",
        "description": "Provide verified general soil-testing steps and official links. This tool cannot measure or infer farm soil values.",
        "parameters": {"type": "object", "properties": {}},
    },
    {
        "name": "navigate_to_page",
        "description": "Return an existing AgriPredict page link for the user to open. Never navigate automatically.",
        "parameters": NavigationInput.model_json_schema(),
    },
]


def _google_schema(schema: dict) -> dict:
    normalized = {}
    for key, value in schema.items():
        if key == "anyOf":
            non_null = [item for item in value if item.get("type") != "null"]
            if len(non_null) == 1 and len(value) == 2:
                normalized.update(_google_schema(non_null[0]))
                normalized["nullable"] = True
            else:
                normalized["anyOf"] = [_google_schema(item) for item in value]
        elif key == "exclusiveMinimum":
            normalized["minimum"] = value
        elif key == "properties":
            normalized[key] = {
                name: _google_schema(property_schema)
                for name, property_schema in value.items()
            }
        elif key == "items":
            normalized[key] = _google_schema(value)
        elif key == "additionalProperties":
            continue
        elif key in {"$defs", "$ref"}:
            raise ValueError("Nested references are not supported in tool schemas.")
        else:
            normalized[key] = value
    return normalized


for declaration in FUNCTION_DECLARATIONS:
    declaration["parameters"] = _google_schema(declaration["parameters"])


class ToolExecutionError(ValueError):
    pass


def _key(value: str) -> str:
    return re.sub(r"[^a-z0-9]", "", value.casefold())


_DISTRICT_ALIASES = {
    "bangalore": "Bengaluru Urban",
    "bangalorerural": "Bengaluru Rural",
    "gulbarga": "Kalaburagi",
    "kalburgi": "Kalaburagi",
    "bijapur": "Vijayapura",
    "bellary": "Ballari",
    "belgaum": "Belagavi",
    "mysore": "Mysuru",
    "shimoga": "Shivamogga",
    "tumkur": "Tumakuru",
    "mangalore": "Dakshina Kannada",
    "chikmagalur": "Chikkamagaluru",
    "chamrajnagar": "Chamarajanagar",
    "bengalurusouth": "Bengaluru Urban",
}

_CROP_ALIASES = {
    "corn": "maize",
    "finger millet": "ragi",
    "sorghum": "jowar",
    "pearl millet": "bajra",
    "ground nut": "groundnut",
    "soybean": "soyabean",
    "horse gram": "horse-gram",
    "horsegram": "horse-gram",
    "green gram": "moong(green gram)",
    "mung bean": "moong(green gram)",
    "black gram": "urad",
    "pigeon pea": "arhar/tur",
    "red gram": "arhar/tur",
    "chickpea": "gram",
    "bengal gram": "gram",
}

_SEASON_ALIASES = {
    "monsoon": "Kharif",
    "whole year": "Whole Year",
    "wholeyear": "Whole Year",
    "winter": "Rabi",
}

_PAGE_LINKS = {
    "dashboard": {"label": "Dashboard", "href": "#dashboard"},
    "farm-planner": {"label": "Farm planner", "href": "#farm-planner"},
    "crop-recommendation": {
        "label": "Crop recommendation",
        "href": "#crop-recommendation",
    },
    "yield-prediction": {"label": "Crop yield prediction", "href": "#yield-prediction"},
    "market-price": {"label": "Market prices", "href": "#market-price"},
    "nearby-mandis": {"label": "Nearby mandis", "href": "#nearby-mandis"},
    "weather": {"label": "Weather", "href": "#weather"},
    "prediction-history": {
        "label": "Prediction history",
        "href": "#prediction-history",
    },
    "settings": {"label": "Settings", "href": "#settings"},
    "farmer-tools": {"label": "Farmer tools", "href": "#farmer-tools"},
}


def _canonical(value: str, values: list[str], aliases: dict | None = None) -> str:
    normalized = _key(value)
    for candidate in values:
        if _key(candidate) == normalized:
            return candidate

    alias_target = (aliases or {}).get(value.strip().casefold())
    if alias_target:
        for candidate in values:
            if _key(candidate) == _key(alias_target):
                return candidate
    raise ToolExecutionError("That value is not available in AgriPredict data.")


def _date(value: str | None, default: date) -> date:
    if value is None:
        return default
    try:
        return date.fromisoformat(value)
    except ValueError as error:
        raise ToolExecutionError("Dates must use YYYY-MM-DD format.") from error


def _json_safe(value):
    if isinstance(value, dict):
        return {str(key): _json_safe(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_json_safe(item) for item in value]
    if hasattr(value, "isoformat"):
        return value.isoformat()
    if hasattr(value, "item"):
        return value.item()
    return value


def _canonical_yield_district(value: str) -> str:
    return _canonical(value, get_available_districts(), _DISTRICT_ALIASES)


def _canonical_market_district(value: str) -> str:
    data = get_market_districts()
    return _canonical(value, data.get("districts", []), _DISTRICT_ALIASES)


def _canonical_crop(value: str, district: str) -> str:
    available = get_available_crops(district)
    matched = _canonical(value, available, _CROP_ALIASES)
    return matched


def _canonical_season(value: str, district: str, crop: str | None = None) -> str:
    valid = (
        get_available_seasons(district, crop)
        if crop
        else ["Kharif", "Rabi", "Summer", "Whole Year"]
    )
    return _canonical(value, valid, _SEASON_ALIASES)


def _canonical_commodity(district: str, value: str) -> str:
    result = get_market_commodities(district)
    commodities = result.get("commodities", [])
    matches = [
        item
        for item in commodities
        if any(
            _key(value) == _key(str(item.get(field) or ""))
            for field in ("display_name", "standard_commodity", "commodity_id")
        )
    ]
    if len(matches) != 1:
        raise ToolExecutionError(
            "I could not match that commodity to one available market listing. Ask the farmer to choose from the available names."
        )
    return str(matches[0]["commodity_id"])


def _canonical_market(
    district: str, commodity_id: str, market_name: str | None
) -> str | None:
    if not market_name:
        return None
    result = get_available_markets(district, commodity_id)
    for item in result.get("markets", []):
        if _key(market_name) in {
            _key(str(item.get("market_name") or "")),
            _key(str(item.get("market_id") or "")),
        }:
            return str(item["market_id"])
    raise ToolExecutionError("That market is not available for this selection.")


def _tool_available_options(arguments: dict, **_context) -> dict:
    values = OptionsInput.model_validate(arguments)
    if values.crop and values.district:
        district = _canonical_yield_district(values.district)
        crop = _canonical_crop(values.crop, district)
        return {"district": district, "crop": crop, "seasons": get_available_seasons(district, crop)}
    if values.district:
        district = _canonical_yield_district(values.district)
        return {"district": district, "crops": get_available_crops(district)}
    return {"districts": get_available_districts()}


def _tool_recommendations(arguments: dict, **_context) -> dict:
    values = RecommendationInput.model_validate(arguments)
    district = _canonical_yield_district(values.district)
    season = _canonical_season(values.season, district)
    result = generate_advanced_recommendations(
        district=district,
        season=season,
        area_acres=values.area_acres,
        year=date.today().year,
        limit=5,
    )
    return _json_safe(result)


def _tool_yield(arguments: dict, **_context) -> dict:
    values = YieldInput.model_validate(arguments)
    district = _canonical_yield_district(values.district)
    crop = _canonical_crop(values.crop, district)
    season = _canonical_season(values.season, district, crop)
    result = predict_deployment_yield(
        district=district,
        crop=crop,
        season=season,
        year=date.today().year,
        area_acres=values.area_acres,
    )
    if not result.get("success"):
        return {"success": False, "reason": result.get("message", "No supported estimate is available.")}
    return _json_safe(result)


def _tool_market_prices(arguments: dict, *, db: Session, **_context) -> dict:
    values = MarketInput.model_validate(arguments)
    district = _canonical_market_district(values.district)
    commodity_id = _canonical_commodity(district, values.commodity)
    market_id = _canonical_market(district, commodity_id, values.market)
    if values.mode == "latest":
        result = get_latest_market_prices(
            db=db,
            district=district,
            commodity_id=commodity_id,
            market_id=market_id,
            page=1,
            limit=10,
        )
        return _json_safe(result)

    today = date.today()
    start_date = _date(values.start_date, today - timedelta(days=90))
    end_date = _date(values.end_date, today)
    result = get_historical_market_prices(
        district=district,
        commodity_id=commodity_id,
        market_id=market_id,
        start_date=start_date,
        end_date=end_date,
        page=1,
        limit=20,
    )
    return _json_safe(result)


def _tool_market_forecast(arguments: dict, **_context) -> dict:
    from app.ml.advanced_market_predictor import predict_historical_market_prices

    values = MarketForecastInput.model_validate(arguments)
    if values.horizon_days is not None and values.horizon_days not in {7, 15, 30}:
        raise ToolExecutionError("Choose a supported forecast horizon: 7, 15, or 30 days.")
    district = _canonical_market_district(values.district)
    commodity_id = _canonical_commodity(district, values.commodity)
    market_id = _canonical_market(district, commodity_id, values.market)
    markets = get_available_markets(district, commodity_id).get("markets", [])
    if not markets:
        return {"prediction_available": False, "reason": "No supported market series is available."}
    if market_id is None:
        market = max(markets, key=lambda row: str(row.get("latest_date") or ""))
        market_id = str(market["market_id"])
        selected_market = market.get("market_name")
    else:
        selected_market = next(
            (row.get("market_name") for row in markets if str(row.get("market_id")) == market_id),
            market_id,
        )
    variety_rows = get_market_varieties(district, commodity_id, market_id).get("varieties", [])
    if not variety_rows:
        return {"prediction_available": False, "reason": "No supported variety and grade series is available."}
    selected = max(
        variety_rows,
        key=lambda row: (str(row.get("latest_date") or ""), int(row.get("total_records") or 0)),
    )
    forecast_result = predict_historical_market_prices(
        district=district,
        commodity_id=commodity_id,
        market_id=market_id,
        variety=str(selected.get("variety") or ""),
        grade=str(selected.get("grade") or ""),
    )
    forecasts = forecast_result.get("forecasts", [])
    if values.horizon_days:
        forecasts = [
            item
            for item in forecasts
            if item.get("horizon_days") == values.horizon_days
        ]
    return _json_safe({
        **forecast_result,
        "selected_market": selected_market,
        "selected_variety": selected.get("variety"),
        "selected_grade": selected.get("grade"),
        "forecasts": forecasts,
    })


def _tool_compare_crops(arguments: dict, **_context) -> dict:
    values = CompareCropsInput.model_validate(arguments)
    district = _canonical_yield_district(values.district)
    season = _canonical_season(values.season, district)
    results = []
    for crop_name in values.crops:
        crop = _canonical_crop(crop_name, district)
        prediction = predict_deployment_yield(
            district=district,
            crop=crop,
            season=_canonical_season(season, district, crop),
            year=date.today().year,
            area_acres=values.area_acres,
        )
        results.append(_json_safe(prediction))
    return {"district": district, "season": season, "area_acres": values.area_acres, "crops": results}


def _tool_weather(_arguments: dict, *, location: dict | None = None, **_context) -> dict:
    if not location or location.get("latitude") is None or location.get("longitude") is None:
        return {"available": False, "needs_location_permission": True}
    latitude = float(location["latitude"])
    longitude = float(location["longitude"])
    try:
        current = get_current_weather(latitude, longitude)
        outlook = get_weather_outlook(latitude, longitude, location.get("district"))
    except WeatherProviderError:
        return {"available": False, "reason": "The configured weather providers are unavailable."}
    return _json_safe({"current": current, "outlook": outlook})


def _tool_nearest_markets(_arguments: dict, *, location: dict | None = None, **_context) -> dict:
    if not location or location.get("latitude") is None or location.get("longitude") is None:
        return {"available": False, "needs_location_permission": True}
    return {
        "markets": nearest_markets(
            float(location["latitude"]),
            float(location["longitude"]),
            limit=5,
        ),
        "coverage_note": "Results are limited to markets with verified coordinates in AgriPredict.",
    }


def _tool_soil_guidance(_arguments: dict, **_context) -> dict:
    return {
        "guidance": [
            "Request a soil test through the district or state agriculture office or a soil testing laboratory.",
            "Collect a representative sample from the field using the laboratory's instructions; do not sample fertilizer bands, compost heaps, field edges, or unusual patches as if they represent the whole field.",
            "Use the laboratory's Soil Health Card and crop-specific advice. AgriPredict has no sensor or laboratory measurement for this farm.",
        ],
        "sources": [
            {
                "title": "Soil Health Card - farmer support",
                "url": "https://soilhealth.dac.gov.in/support",
            },
            {
                "title": "ICAR Krishi Vigyan Kendras",
                "url": "https://icar.gov.in/en/krishi-vigyan-kendras-kvks",
            },
        ],
        "measurement_available": False,
    }


def _tool_navigation(arguments: dict, **_context) -> dict:
    values = NavigationInput.model_validate(arguments)
    return {"navigation": _PAGE_LINKS[values.page], "page_id": values.page}


_DISPATCH = {
    "get_available_options": _tool_available_options,
    "get_crop_recommendations": _tool_recommendations,
    "predict_crop_yield": _tool_yield,
    "get_mandi_prices": _tool_market_prices,
    "predict_market_price": _tool_market_forecast,
    "compare_crops": _tool_compare_crops,
    "get_weather_information": _tool_weather,
    "get_nearest_mandis": _tool_nearest_markets,
    "get_soil_testing_guidance": _tool_soil_guidance,
    "navigate_to_page": _tool_navigation,
}


def execute_tool(name: str, arguments: dict, **context) -> dict:
    tool = _DISPATCH.get(name)
    if tool is None:
        return {"error": "That assistant tool is not available."}
    try:
        return _json_safe(tool(arguments, **context))
    except (ValidationError, ToolExecutionError, ValueError) as error:
        return {"error": str(error)}
    except FileNotFoundError:
        return {"error": "The required project data or model is unavailable."}
    except Exception:
        logger.exception("AgriAI tool execution failed for %s", name)
        return {"error": "The requested agricultural data could not be retrieved."}
