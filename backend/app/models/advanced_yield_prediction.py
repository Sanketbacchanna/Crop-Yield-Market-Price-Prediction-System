
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    DECIMAL,
    DateTime,
    ForeignKey,
    JSON,
    Index,
)

from app.database import Base


class AdvancedYieldPrediction(Base):

    __tablename__ = "advanced_yield_prediction_table"

    # ==========================================
    # PRIMARY KEY AND USER INFORMATION
    # ==========================================

    prediction_id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id = Column(
        Integer,
        ForeignKey("user_table.user_id"),
        nullable=False,
        index=True
    )

    # ==========================================
    # AGRICULTURAL INFORMATION
    # ==========================================

    state = Column(
        String(100),
        nullable=False,
        default="Karnataka"
    )

    district = Column(
        String(100),
        nullable=False
    )

    crop_name = Column(
        String(150),
        nullable=False
    )

    season = Column(
        String(45),
        nullable=False
    )

    crop_year = Column(
        Integer,
        nullable=False
    )

    area_acres = Column(
        DECIMAL(18, 6),
        nullable=False
    )

    area_hectares = Column(
        DECIMAL(18, 6),
        nullable=False
    )

    # ==========================================
    # PREDICTION RESULTS
    # ==========================================

    yield_tonnes_per_hectare = Column(
        DECIMAL(18, 6),
        nullable=False
    )

    yield_kg_per_acre = Column(
        DECIMAL(18, 4),
        nullable=False
    )

    total_production_kg = Column(
        DECIMAL(24, 4),
        nullable=False
    )

    total_production_tonnes = Column(
        DECIMAL(24, 6),
        nullable=False
    )

    total_production_quintals = Column(
        DECIMAL(24, 4),
        nullable=False
    )

    # ==========================================
    # MODEL INFORMATION
    # ==========================================

    model_name = Column(
        String(150),
        nullable=False
    )

    model_version = Column(
        String(50),
        nullable=False
    )

    prediction_method = Column(
        String(150),
        nullable=False
    )

    # ==========================================
    # HISTORICAL DATA COVERAGE
    # ==========================================

    historical_years = Column(
        Integer,
        nullable=False
    )

    recent_years = Column(
        Integer,
        nullable=False
    )

    latest_historical_year = Column(
        Integer,
        nullable=False
    )

    data_support = Column(
        String(100),
        nullable=False
    )

    # ==========================================
    # COMPLETE PREDICTION RESPONSE
    # ==========================================

    result_snapshot = Column(
        JSON,
        nullable=False
    )

    # ==========================================
    # PREDICTION DATE AND TIME (UTC)
    # ==========================================

    prediction_date = Column(
        DateTime,
        nullable=False,
        default=lambda: datetime.now(
            timezone.utc
        ).replace(tzinfo=None)
    )

    # ==========================================
    # DATABASE INDEXES
    # ==========================================

    __table_args__ = (
        Index(
            "idx_advanced_yield_user_date",
            "user_id",
            "prediction_date"
        ),
        Index(
            "idx_advanced_yield_user_crop",
            "user_id",
            "crop_name"
        ),
    )
