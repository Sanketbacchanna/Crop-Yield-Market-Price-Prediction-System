import logging
import os

from app.models import (
    User,
    Crop,
    AgriculturalData,
    WeatherData,
    MarketPrice,
    YieldPrediction,
    PricePrediction,
    CropRecommendation,
    FarmProfile,
    CropHistory,
)
from fastapi import FastAPI
from sqlalchemy import text
from app.routes.crops import router as crops_router
from app.database import engine
from app.routes.agricultural_data import router as agricultural_data_router
from app.routes.weather_data import router as weather_data_router
from app.routes.weather import router as weather_router
from app.routes.market_price import router as market_price_router
from app.routes.yield_prediction import router as yield_prediction_router
from app.routes.price_prediction import router as price_prediction_router
from app.routes.crop_recommendation import router as crop_recommendation_router
from app.routes.auth import router as auth_router
from app.routes.farms import router as farms_router
from app.routes.crop_history import router as crop_history_router
from fastapi.middleware.cors import CORSMiddleware
from app.routes import advanced_yield
from app.routes import advanced_market
from app.routes import advanced_crop_recommendation
from app.ai_assistant.router import router as ai_assistant_router
from app.ai_assistant.voice import router as ai_voice_router

app = FastAPI(
    title="Crop Yield & Market Price Prediction Portal",
    version="1.0.0"
)
app.include_router(
    advanced_crop_recommendation.router
)
logger = logging.getLogger(__name__)
cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,"
        "https://crop-yield-market-price-prediction.vercel.app"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(farms_router)
app.include_router(crop_history_router)
app.include_router(crops_router)
app.include_router(agricultural_data_router)
app.include_router(weather_data_router)
app.include_router(weather_router)
app.include_router(market_price_router)
app.include_router(yield_prediction_router)
app.include_router(price_prediction_router)
app.include_router(crop_recommendation_router)
app.include_router(advanced_yield.router)
app.include_router(advanced_market.router)
app.include_router(ai_assistant_router)
app.include_router(ai_voice_router)

@app.get("/")
def root():
    return {
        "message": "Crop Yield & Market Price Prediction Portal API is running"
    }

@app.get("/health")
def health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "OK",
            "database": "Connected"
        }

    except Exception:
        logger.exception("Database health check failed")
        return {
            "status": "ERROR",
            "database": "Connection failed"
        }
