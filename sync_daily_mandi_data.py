
import sys
import json
import hashlib

from pathlib import Path
from datetime import date
from decimal import Decimal, InvalidOperation

import pandas as pd
from sqlalchemy import text


# =========================================================
# PROJECT CONFIGURATION
# =========================================================

ROOT = Path(__file__).resolve().parent

BACKEND_DIR = ROOT / "backend"

sys.path.insert(0, str(BACKEND_DIR))

from backend.app.database import SessionLocal


CSV_PATH = (
    ROOT
    / "ml"
    / "datasets"
    / "karnataka_daily_mandi_finalized.csv"
)

TABLE_NAME = "mandi_market_observations"


# =========================================================
# HELPER FUNCTIONS
# =========================================================

def clean_text(value):

    if pd.isna(value):
        return ""

    return str(value).strip()


def is_true(value):

    return clean_text(value).lower() in {
        "true", "1", "yes"
    }


def clean_price(value):

    if pd.isna(value) or clean_text(value) == "":
        return None

    try:
        price = Decimal(str(value))

        if not price.is_finite():
            return None

        if price <= 0:
            return None

        if price > Decimal("9999999999.99"):
            return None

        return price.quantize(Decimal("0.01"))

    except (InvalidOperation, ValueError):
        return None


# =========================================================
# GENERATE UNIQUE OBSERVATION KEY
# =========================================================

def generate_observation_key(row):

    identity = [
        row["state"].casefold(),
        row["district_name"].casefold(),
        row["market_id"].casefold(),
        row["commodity_id"].casefold(),
        row["variety"].casefold(),
        row["grade"].casefold(),
        row["arrival_date"].isoformat()
    ]

    identity_string = json.dumps(
        identity,
        ensure_ascii=False,
        separators=(",", ":")
    )

    return hashlib.sha256(
        identity_string.encode("utf-8")
    ).hexdigest()


# =========================================================
# VALIDATE AND PREPARE RECORD
# =========================================================

def prepare_record(item):

    if not is_true(item["mapping_ready"]):
        return None

    if not is_true(item["price_valid"]):
        return None

    if not is_true(item["date_valid"]):
        return None

    if is_true(item["repeated_observation_key"]):
        return None

    state = clean_text(item["state"])

    if state.casefold() != "karnataka":
        return None

    try:
        arrival_date = date.fromisoformat(
            clean_text(item["arrival_date"])
        )
    except ValueError:
        return None

    if arrival_date > date.today():
        return None

    min_price = clean_price(item["min_price"])
    max_price = clean_price(item["max_price"])
    modal_price = clean_price(item["modal_price"])

    if modal_price is None:
        return None

    if pd.notna(item["min_price"]) and min_price is None:
        return None

    if pd.notna(item["max_price"]) and max_price is None:
        return None

    if min_price is not None and min_price > modal_price:
        return None

    if max_price is not None and max_price < modal_price:
        return None

    row = {
        "state": "Karnataka",

        "district_name": clean_text(
            item["district_name"]
        ),

        "market_id": clean_text(
            item["market_id"]
        ),

        "market_name": clean_text(
            item["market_name"]
        ),

        "commodity_id": clean_text(
            item["commodity_id"]
        ),

        "commodity_name": clean_text(
            item["standard_commodity"]
        ),

        "variety": clean_text(item["variety"]),
        "grade": clean_text(item["grade"]),

        "arrival_date": arrival_date,

        "min_price": min_price,
        "max_price": max_price,
        "modal_price": modal_price,

        "price_currency": "Unverified",
        "price_unit": "Unknown",

        "unit_verified": False,
        "mapping_verified": False,
        "source_verified": False,

        "source_type": "Daily CSV",

        "source_file": clean_text(
            item["source_file"]
        ),

        "original_district": clean_text(
            item["original_district"]
        ),

        "original_market": clean_text(
            item["original_market"]
        ),

        "original_commodity": clean_text(
            item["original_commodity"]
        ),

        "quality_status": clean_text(
            item["quality_status"]
        ),

        "training_eligible": False,
        "profitability_eligible": False
    }

    required_fields = [
        "district_name",
        "market_id",
        "market_name",
        "commodity_id",
        "commodity_name",
        "quality_status"
    ]

    if any(not row[field] for field in required_fields):
        return None

    row["observation_key"] = generate_observation_key(row)

    return row


# =========================================================
# INSERT QUERY
# =========================================================

INSERT_QUERY = text("""
    INSERT INTO mandi_market_observations (
        observation_key,
        state,
        district_name,
        market_id,
        market_name,
        commodity_id,
        commodity_name,
        variety,
        grade,
        arrival_date,
        min_price,
        max_price,
        modal_price,
        price_currency,
        price_unit,
        unit_verified,
        mapping_verified,
        source_verified,
        source_type,
        source_file,
        original_district,
        original_market,
        original_commodity,
        quality_status,
        training_eligible,
        profitability_eligible
    )
    VALUES (
        :observation_key,
        :state,
        :district_name,
        :market_id,
        :market_name,
        :commodity_id,
        :commodity_name,
        :variety,
        :grade,
        :arrival_date,
        :min_price,
        :max_price,
        :modal_price,
        :price_currency,
        :price_unit,
        :unit_verified,
        :mapping_verified,
        :source_verified,
        :source_type,
        :source_file,
        :original_district,
        :original_market,
        :original_commodity,
        :quality_status,
        :training_eligible,
        :profitability_eligible
    )
    ON DUPLICATE KEY UPDATE
        observation_key = observation_key
""")


# =========================================================
# MAIN SYNCHRONIZATION
# =========================================================

def main():

    print("=" * 70)
    print("KARNATAKA DAILY MANDI SYNCHRONIZATION")
    print("=" * 70)

    if not CSV_PATH.exists():
        raise FileNotFoundError(CSV_PATH)

    df = pd.read_csv(CSV_PATH)

    print("CSV file:", CSV_PATH.name)
    print("CSV records:", len(df))

    valid_records = []
    rejected_records = 0
    csv_duplicates = 0

    seen_keys = set()

    for _, item in df.iterrows():

        row = prepare_record(item)

        if row is None:
            rejected_records += 1
            continue

        key = row["observation_key"]

        if key in seen_keys:
            csv_duplicates += 1
            continue

        seen_keys.add(key)
        valid_records.append(row)

    print("Valid records:", len(valid_records))
    print("Rejected records:", rejected_records)
    print("CSV duplicates:", csv_duplicates)

    if not valid_records:
        print("No valid records available.")
        return

    db = SessionLocal()

    try:

        database_name = db.execute(
            text("SELECT DATABASE()")
        ).scalar()

        print("Connected database:", database_name)

        if database_name != "crop_yield":
            raise RuntimeError("Unexpected database.")

        before_count = db.execute(
            text("""
                SELECT COUNT(*)
                FROM mandi_market_observations
            """)
        ).scalar()

        print("Records before import:", before_count)

        existing_records = db.execute(
            text("""
                SELECT
                    observation_key,
                    min_price,
                    max_price,
                    modal_price
                FROM mandi_market_observations
            """)
        ).mappings().all()

        existing = {
            row["observation_key"]: row
            for row in existing_records
        }

        new_records = []
        skipped_duplicates = 0
        conflicting_records = 0

        for row in valid_records:

            key = row["observation_key"]

            if key not in existing:
                new_records.append(row)
                continue

            previous = existing[key]

            same_prices = all(
                previous[field] == row[field]
                for field in (
                    "min_price",
                    "max_price",
                    "modal_price"
                )
            )

            if same_prices:
                skipped_duplicates += 1
            else:
                conflicting_records += 1

        # Insert new observations in batches

        batch_size = 100

        for start in range(
            0, len(new_records), batch_size
        ):

            batch = new_records[
                start:start + batch_size
            ]

            db.execute(INSERT_QUERY, batch)

        db.commit()

        after_count = db.execute(
            text("""
                SELECT COUNT(*)
                FROM mandi_market_observations
            """)
        ).scalar()

        coverage = db.execute(
            text("""
                SELECT
                    COUNT(DISTINCT district_name)
                        AS districts,

                    COUNT(DISTINCT market_id)
                        AS markets,

                    COUNT(DISTINCT commodity_id)
                        AS commodities,

                    MIN(arrival_date)
                        AS earliest_date,

                    MAX(arrival_date)
                        AS latest_date,

                    SUM(unit_verified)
                        AS verified_units,

                    SUM(training_eligible)
                        AS training_records

                FROM mandi_market_observations
            """)
        ).mappings().one()

        print("\n" + "=" * 70)
        print("SYNCHRONIZATION SUMMARY")
        print("=" * 70)

        print("New observation candidates:", len(new_records))
        print("Net records added:", after_count - before_count)
        print("Existing duplicates skipped:", skipped_duplicates)
        print("Conflicting prices skipped:", conflicting_records)
        print("Rejected records:", rejected_records)
        print("Total database records:", after_count)

        print("Districts:", coverage["districts"])
        print("Markets:", coverage["markets"])
        print("Commodities:", coverage["commodities"])

        print("Earliest date:", coverage["earliest_date"])
        print("Latest date:", coverage["latest_date"])

        print("Verified units:", coverage["verified_units"])
        print("Training eligible:", coverage["training_records"])

        print("Records deleted: 0")

        print("\nSYNCHRONIZATION COMPLETED")

    except Exception:

        db.rollback()

        print("Synchronization failed.")
        print("Uncommitted changes rolled back.")

        raise

    finally:

        db.close()

        print("Database connection closed.")


if __name__ == "__main__":
    main()
