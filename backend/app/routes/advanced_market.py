
from datetime import date
import logging

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db

from app.services.advanced_market_service import (
    get_market_districts,
    get_market_commodities,
    get_available_markets,
    get_latest_market_prices,
    get_historical_market_prices,
    get_market_data_coverage
)


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/advanced-market",
    tags=["Advanced Market Price"]
)


# =========================================================
# SAFE SERVICE EXECUTION
# =========================================================

def execute_service(service, **kwargs):

    try:

        return service(**kwargs)

    except HTTPException:

        raise

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except FileNotFoundError:

        logger.exception("Market dataset unavailable")

        raise HTTPException(
            status_code=503,
            detail="Market dataset is currently unavailable."
        )

    except Exception:

        logger.exception("Advanced market service failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve market information."
        )


# =========================================================
# GET ALL DISTRICTS
# =========================================================

@router.get("/districts")
def market_districts():

    return execute_service(
        get_market_districts
    )


# =========================================================
# GET DISTRICT-WISE COMMODITIES
# =========================================================

@router.get("/commodities")
def market_commodities(

    district: str = Query(
        ...,
        min_length=1,
        max_length=100
    )

):

    return execute_service(
        get_market_commodities,
        district=district.strip()
    )


# =========================================================
# GET AVAILABLE MARKETS
# =========================================================

@router.get("/markets")
def market_list(

    district: str = Query(
        ...,
        min_length=1,
        max_length=100
    ),

    commodity_id: str | None = Query(
        None,
        min_length=1,
        max_length=255
    )

):

    return execute_service(
        get_available_markets,
        district=district.strip(),
        commodity_id=commodity_id
    )


# =========================================================
# GET LATEST STORED MARKET PRICES
# =========================================================

@router.get("/latest")
def latest_market_prices(

    district: str = Query(
        ...,
        min_length=1,
        max_length=100
    ),

    commodity_id: str | None = Query(
        None,
        min_length=1,
        max_length=255
    ),

    market_id: str | None = Query(
        None,
        min_length=1,
        max_length=255
    ),

    page: int = Query(
        1,
        ge=1
    ),

    limit: int = Query(
        20,
        ge=1,
        le=100
    ),

    db: Session = Depends(get_db)

):

    return execute_service(
        get_latest_market_prices,
        db=db,
        district=district.strip(),
        commodity_id=commodity_id,
        market_id=market_id,
        page=page,
        limit=limit
    )


# =========================================================
# GET HISTORICAL MARKET PRICES
# =========================================================

@router.get("/history")
def historical_market_prices(

    district: str = Query(
        ...,
        min_length=1,
        max_length=100
    ),

    commodity_id: str = Query(
        ...,
        min_length=1,
        max_length=255
    ),

    market_id: str | None = Query(
        None,
        min_length=1,
        max_length=255
    ),

    start_date: date | None = Query(None),

    end_date: date | None = Query(None),

    page: int = Query(
        1,
        ge=1
    ),

    limit: int = Query(
        20,
        ge=1,
        le=100
    )

):

    if start_date and end_date:

        if start_date > end_date:

            raise HTTPException(
                status_code=400,
                detail=(
                    "Start date cannot be "
                    "greater than end date."
                )
            )

    return execute_service(
        get_historical_market_prices,
        district=district.strip(),
        commodity_id=commodity_id,
        market_id=market_id,
        start_date=start_date,
        end_date=end_date,
        page=page,
        limit=limit
    )


# =========================================================
# GET OVERALL DATA COVERAGE
# =========================================================

@router.get("/coverage")
def market_coverage():

    return execute_service(
        get_market_data_coverage
    )


from typing import Literal

from app.services.advanced_market_service import (
    get_market_varieties,
    get_market_price_trends
)

# =========================================================
# GET MARKET VARIETIES
# =========================================================

@router.get("/varieties")
def market_varieties(

    district: str = Query(
        ..., min_length=1, max_length=100
    ),

    commodity_id: str = Query(
        ..., min_length=1, max_length=255
    ),

    market_id: str = Query(
        ..., min_length=1, max_length=255
    )

):

    return execute_service(
        get_market_varieties,
        district=district,
        commodity_id=commodity_id,
        market_id=market_id
    )


# =========================================================
# GET HISTORICAL PRICE TRENDS
# =========================================================

@router.get("/trends")
def market_price_trends(

    district: str = Query(
        ..., min_length=1, max_length=100
    ),

    commodity_id: str = Query(
        ..., min_length=1, max_length=255
    ),

    market_id: str = Query(
        ..., min_length=1, max_length=255
    ),

    variety: str = Query(
        ..., max_length=150
    ),

    grade: str = Query(
        ..., max_length=100
    ),

    start_date: date = Query(...),

    end_date: date = Query(...),

    interval: Literal[
        "daily",
        "weekly",
        "monthly",
        "yearly"
    ] = Query("monthly")

):

    return execute_service(
        get_market_price_trends,
        district=district,
        commodity_id=commodity_id,
        market_id=market_id,
        variety=variety,
        grade=grade,
        start_date=start_date,
        end_date=end_date,
        interval=interval
    )

# ==========================================================
# MARKET FORECAST SUPPORT ENDPOINT
# ==========================================================

from app.services.advanced_market_service import (
    get_market_forecast_support,
)


@router.get("/forecast-support")
def market_forecast_support(
    district: str = Query(..., min_length=1),
    commodity_id: str = Query(..., min_length=1),
    market_id: str = Query(..., min_length=1),
    variety: str = Query(...),
    grade: str = Query(...),
):
    return execute_service(
        get_market_forecast_support,
        district=district,
        commodity_id=commodity_id,
        market_id=market_id,
        variety=variety,
        grade=grade,
    )

# ==========================================================
# HYBRID MARKET PRICE PREDICTION ENDPOINT
# ==========================================================

from app.ml.advanced_market_predictor import (
    predict_historical_market_prices,
)


@router.get("/predict")
def market_price_prediction(
    district: str = Query(..., min_length=1),
    commodity_id: str = Query(..., min_length=1),
    market_id: str = Query(..., min_length=1),
    variety: str = Query(...),
    grade: str = Query(...),
    as_of_date: date | None = Query(
        default=None,
        description=(
            "Optional latest historical forecast origin date"
        ),
    ),
):
    return execute_service(
        predict_historical_market_prices,
        district=district,
        commodity_id=commodity_id,
        market_id=market_id,
        variety=variety,
        grade=grade,
        as_of_date=as_of_date,
    )