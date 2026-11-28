from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.ml.deployment_yield_predictor import (
    get_available_districts,
    get_available_crops,
    get_available_seasons,
    predict_deployment_yield
)


router = APIRouter(
    prefix="/advanced-yield",
    tags=["Advanced Crop Yield"]
)


# =====================================================
# REQUEST SCHEMA
# =====================================================

class YieldPredictionRequest(BaseModel):

    district: str = Field(min_length=1)

    crop: str = Field(min_length=1)

    season: str = Field(min_length=1)

    year: int = Field(
        ge=2023,
        le=2100,
        strict=True
    )

    area_acres: float = Field(
        gt=0,
        allow_inf_nan=False
    )


# =====================================================
# DISTRICTS API
# =====================================================

@router.get("/districts")
def districts():

    values = get_available_districts()

    return {
        "success": True,
        "state": "Karnataka",
        "total": len(values),
        "districts": values
    }


# =====================================================
# CROPS API
# =====================================================

@router.get("/crops")
def crops(district: str | None = None):

    if district is not None:

        valid_districts = {
            value.casefold()
            for value in get_available_districts()
        }

        if district.strip().casefold() not in valid_districts:

            raise HTTPException(
                status_code=404,
                detail="District not found."
            )

    values = get_available_crops(district)

    return {
        "success": True,
        "district": district,
        "total": len(values),
        "crops": values
    }


# =====================================================
# SEASONS API
# =====================================================

@router.get("/seasons")
def seasons(district: str, crop: str):

    values = get_available_seasons(
        district,
        crop
    )

    return {
        "success": True,
        "district": district,
        "crop": crop,
        "total": len(values),
        "seasons": values
    }


# =====================================================
# PREDICTION API
# =====================================================

@router.post("/predict")
def predict(request: YieldPredictionRequest):

    result = predict_deployment_yield(
        district=request.district,
        crop=request.crop,
        season=request.season,
        year=request.year,
        area_acres=request.area_acres
    )

    if not result["success"]:

        raise HTTPException(
            status_code=422,
            detail=result
        )

    return result