
import sys
from pathlib import Path

from sqlalchemy import text


ROOT = Path(__file__).resolve().parent

sys.path.insert(0, str(ROOT / "backend"))

from app.database import SessionLocal  # pyright: ignore[reportMissingImports]


CREATE_TABLE_QUERY = text("""
CREATE TABLE IF NOT EXISTS mandi_market_observations (

    id BIGINT NOT NULL AUTO_INCREMENT,

    observation_key CHAR(64) NOT NULL,

    state VARCHAR(100) NOT NULL DEFAULT 'Karnataka',
    district_name VARCHAR(100) NOT NULL,

    market_id VARCHAR(255) NOT NULL,
    market_name VARCHAR(150) NOT NULL,

    commodity_id VARCHAR(255) NOT NULL,
    commodity_name VARCHAR(150) NOT NULL,

    variety VARCHAR(150) NOT NULL DEFAULT '',
    grade VARCHAR(100) NOT NULL DEFAULT '',

    arrival_date DATE NOT NULL,

    min_price DECIMAL(12,2) NULL,
    max_price DECIMAL(12,2) NULL,
    modal_price DECIMAL(12,2) NOT NULL,

    price_currency VARCHAR(30)
        NOT NULL DEFAULT 'Unverified',

    price_unit VARCHAR(50)
        NOT NULL DEFAULT 'Unknown',

    unit_verified BOOLEAN NOT NULL DEFAULT FALSE,
    mapping_verified BOOLEAN NOT NULL DEFAULT FALSE,
    source_verified BOOLEAN NOT NULL DEFAULT FALSE,

    source_type VARCHAR(50) NOT NULL,
    source_file VARCHAR(255) NULL,

    original_district VARCHAR(150) NULL,
    original_market VARCHAR(150) NULL,
    original_commodity VARCHAR(150) NULL,

    quality_status VARCHAR(100) NOT NULL,

    training_eligible BOOLEAN NOT NULL DEFAULT FALSE,
    profitability_eligible BOOLEAN NOT NULL DEFAULT FALSE,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_observation_key (observation_key),

    INDEX idx_mandi_district_commodity_date
        (district_name, commodity_id, arrival_date),

    INDEX idx_mandi_market_date
        (market_id, arrival_date),

    INDEX idx_mandi_arrival_date
        (arrival_date),

    INDEX idx_mandi_training_eligible
        (training_eligible)
)
""")


def main():

    print("=" * 70)
    print("ADVANCED MANDI DATABASE TABLE SETUP")
    print("=" * 70)

    db = SessionLocal()

    try:

        bind = db.get_bind()

        print("Database host:", bind.url.host)
        print("Database port:", bind.url.port)

        database_name = db.execute(
            text("SELECT DATABASE()")
        ).scalar()

        print("Database name:", database_name)

        if database_name != "crop_yield":
            raise RuntimeError("Unexpected database.")

        print("\nCreating advanced mandi table...")

        db.execute(CREATE_TABLE_QUERY)

        db.commit()

        columns = db.execute(
            text("DESCRIBE mandi_market_observations")
        ).fetchall()

        print("\nTABLE STRUCTURE")
        print("-" * 70)

        for column in columns:
            print(column[0], "|", column[1])

        total_records = db.execute(
            text("""
                SELECT COUNT(*)
                FROM mandi_market_observations
            """)
        ).scalar()

        print("\n" + "=" * 70)
        print("VERIFICATION SUMMARY")
        print("=" * 70)

        print("Table: mandi_market_observations")
        print("Total columns:", len(columns))
        print("Total records:", total_records)

        print("\nTABLE AVAILABLE SUCCESSFULLY")

    except Exception as error:

        db.rollback()

        print("Table creation or verification failed:")
        print(type(error).__name__)

        raise

    finally:

        db.close()

        print("Database connection closed.")


if __name__ == "__main__":
    main()
