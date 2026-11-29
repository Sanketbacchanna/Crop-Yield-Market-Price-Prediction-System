from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query

from app.auth import get_current_user
from app.models.user import User

from app.ml.deployment_yield_predictor import (
    get_available_districts,
)

from app.services.advanced_crop_recommendation import (
    generate_advanced_recommendations,
)


router = APIRouter(
    prefix="/advanced-crop-recommendation",
    tags=["Advanced Crop Recommendation"],
)


@router.get("/districts")
def available_districts():

    return {
        "success": True,
        "state": "Karnataka",
        "districts": get_available_districts(),
    }


@router.get("/seasons")
def available_seasons():

    return {
        "success": True,
        "seasons": [
            "Kharif",
            "Rabi",
            "Summer",
            "Whole Year",
        ],
    }


@router.get("/recommend")
def recommend_crops(
    district: str = Query(
        min_length=1,
        max_length=100
    ),

    season: str = Query(
        min_length=1,
        max_length=45
    ),

    area_acres: float = Query(
        default=1.0,
        gt=0,
        le=100000,
        allow_inf_nan=False,
    ),

    year: int = Query(
        default=date.today().year,
        ge=2023,
        le=2100,
    ),

    limit: int = Query(
        default=5,
        ge=1,
        le=50,
    ),

    current_user: User = Depends(
        get_current_user
    ),
):

    try:

        return generate_advanced_recommendations(
            district=district,
            season=season,
            area_acres=area_acres,
            year=year,
            limit=limit,
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error

    except FileNotFoundError as error:

        raise HTTPException(
            status_code=503,
            detail="Recommendation model is unavailable.",
        ) from error