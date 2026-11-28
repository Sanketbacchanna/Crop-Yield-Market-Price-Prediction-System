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
