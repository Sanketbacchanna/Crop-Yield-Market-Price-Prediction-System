
import logging
import math
from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_db
from app.auth import get_current_user
from app.models.user import User

from app.models.advanced_yield_prediction import (
    AdvancedYieldPrediction
)

from app.ml.deployment_yield_predictor import (
    get_available_districts,
    get_available_crops,
    get_available_seasons,
    predict_deployment_yield
)


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/advanced-yield",
    tags=["Advanced Crop Yield"]
)


# =====================================================
# REQUEST SCHEMA
# =====================================================

class YieldPredictionRequest(BaseModel):

    district: str = Field(
        min_length=1,
        max_length=100
    )

    crop: str = Field(
        min_length=1,
        max_length=150
    )

    season: str = Field(
        min_length=1,
        max_length=45
    )

    year: int = Field(
        ge=2023,
        le=2100,
        strict=True
    )

    area_acres: float = Field(
        gt=0,
        le=1000000,
        allow_inf_nan=False
    )


# =====================================================
# DATE SERIALIZATION
# =====================================================

def serialize_date(value):

    if value is None:
        return None

    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)

    return value.isoformat()


# =====================================================
# HISTORY SERIALIZATION
# =====================================================

def serialize_prediction(record):

    return {
        "prediction_id": record.prediction_id,
        "state": record.state,
        "district": record.district,
        "crop_name": record.crop_name,
        "season": record.season,
        "crop_year": record.crop_year,

        "area_acres": float(record.area_acres),
        "area_hectares": float(record.area_hectares),

        "yield_tonnes_per_hectare": float(
            record.yield_tonnes_per_hectare
        ),

        "yield_kg_per_acre": float(
            record.yield_kg_per_acre
        ),

        "total_production_kg": float(
            record.total_production_kg
        ),

        "total_production_tonnes": float(
            record.total_production_tonnes
        ),

        "total_production_quintals": float(
            record.total_production_quintals
        ),

        "model_name": record.model_name,
        "model_version": record.model_version,
        "prediction_method": record.prediction_method,

        "historical_years": record.historical_years,
        "recent_years": record.recent_years,

        "latest_historical_year": (
            record.latest_historical_year
        ),

        "data_support": record.data_support,

        "prediction_date": serialize_date(
            record.prediction_date
        ),

        "result_snapshot": record.result_snapshot
    }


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
# PREDICTION AND AUTOMATIC STORAGE API
# =====================================================

@router.post("/predict")
def predict(
    request: YieldPredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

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

    input_data = result["input"]
    prediction = result["prediction"]
    model = result["model"]
    reliability = result["reliability"]

    # Validate numeric prediction results

    numeric_values = {
        "area_acres": (
            input_data["area_acres"], 12
        ),
        "area_hectares": (
            input_data["area_hectares"], 12
        ),
        "yield_tonnes_per_hectare": (
            prediction["yield_tonnes_per_hectare"], 12
        ),
        "yield_kg_per_acre": (
            prediction["yield_kg_per_acre"], 14
        ),
        "total_production_kg": (
            prediction["total_production_kg"], 20
        ),
        "total_production_tonnes": (
            prediction["total_production_tonnes"], 18
        ),
        "total_production_quintals": (
            prediction["total_production_quintals"], 20
        )
    }

    for field, (value, digits) in numeric_values.items():

        value = float(value)

        if (
            not math.isfinite(value)
            or value < 0
            or value >= 10 ** digits
        ):
            raise HTTPException(
                status_code=422,
                detail=f"Invalid prediction value: {field}"
            )

    # Create database record

    record = AdvancedYieldPrediction(

        user_id=current_user.user_id,

        state=input_data["state"],
        district=input_data["district"],
        crop_name=input_data["crop"],
        season=input_data["season"],
        crop_year=input_data["year"],

        area_acres=input_data["area_acres"],
        area_hectares=input_data["area_hectares"],

        yield_tonnes_per_hectare=(
            prediction["yield_tonnes_per_hectare"]
        ),

        yield_kg_per_acre=(
            prediction["yield_kg_per_acre"]
        ),

        total_production_kg=(
            prediction["total_production_kg"]
        ),

        total_production_tonnes=(
            prediction["total_production_tonnes"]
        ),

        total_production_quintals=(
            prediction["total_production_quintals"]
        ),

        model_name=model["name"],
        model_version=model["version"],
        prediction_method=model["method"],

        historical_years=reliability["historical_years"],
        recent_years=reliability["recent_years"],

        latest_historical_year=(
            reliability["latest_historical_year"]
        ),

        data_support=reliability["data_support"],

        result_snapshot=result
    )

    try:

        db.add(record)
        db.flush()

        prediction_id = record.prediction_id

        prediction_date = serialize_date(
            record.prediction_date
        )

        db.commit()

    except SQLAlchemyError:

        db.rollback()

        logger.exception(
            "Unable to save advanced yield prediction"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to save prediction history."
        )

    # Preserve existing response structure

    return {
        **result,
        "prediction_id": prediction_id,
        "prediction_date": prediction_date,
        "saved_to_history": True
    }


# =====================================================
# GET USER PREDICTION HISTORY
# =====================================================

@router.get("/history")
def get_prediction_history(

    district: str | None = Query(
        default=None,
        max_length=100
    ),

    crop: str | None = Query(
        default=None,
        max_length=150
    ),

    season: str | None = Query(
        default=None,
        max_length=45
    ),

    year: int | None = Query(
        default=None,
        ge=2023,
        le=2100
    ),

    page: int = Query(default=1, ge=1),

    limit: int = Query(
        default=20,
        ge=1,
        le=100
    ),

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user)
):

    query = db.query(
        AdvancedYieldPrediction
    ).filter(
        AdvancedYieldPrediction.user_id
        == current_user.user_id
    )

    if district:

        query = query.filter(
            AdvancedYieldPrediction.district
            == district.strip()
        )

    if crop:

        query = query.filter(
            AdvancedYieldPrediction.crop_name
            == crop.strip()
        )

    if season:

        query = query.filter(
            AdvancedYieldPrediction.season
            == season.strip()
        )

    if year is not None:

        query = query.filter(
            AdvancedYieldPrediction.crop_year
            == year
        )

    total = query.count()

    records = (
        query.order_by(
            AdvancedYieldPrediction.prediction_date.desc(),
            AdvancedYieldPrediction.prediction_id.desc()
        )
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "success": True,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": math.ceil(total / limit),
        "data": [
            serialize_prediction(record)
            for record in records
        ]
    }


# =====================================================
# DELETE USER PREDICTION HISTORY
# =====================================================

@router.delete("/history/{prediction_id}")
def delete_prediction_history(

    prediction_id: int,

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user)
):

    record = db.query(
        AdvancedYieldPrediction
    ).filter(
        AdvancedYieldPrediction.prediction_id
        == prediction_id,

        AdvancedYieldPrediction.user_id
        == current_user.user_id
    ).first()

    if record is None:

        raise HTTPException(
            status_code=404,
            detail="Prediction record not found."
        )

    try:

        db.delete(record)
        db.commit()

    except SQLAlchemyError:

        db.rollback()

        logger.exception(
            "Unable to delete prediction history"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to delete prediction record."
        )

    return {
        "success": True,
        "message": "Prediction deleted successfully.",
        "prediction_id": prediction_id
    }
