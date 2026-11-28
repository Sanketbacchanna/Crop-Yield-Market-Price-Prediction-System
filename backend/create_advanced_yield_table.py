
from sqlalchemy import inspect, text

from app.database import engine
from app.models.user import User
from app.models.advanced_yield_prediction import (
    AdvancedYieldPrediction
)


def create_table():

    table_name = AdvancedYieldPrediction.__tablename__

    print("=" * 65)
    print("ADVANCED YIELD PREDICTION TABLE SETUP")
    print("=" * 65)

    try:
        # Check database connection
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        print("Database connection: SUCCESS")
        print("Database name:", engine.url.database)

        inspector = inspect(engine)

        # Verify parent table
        if not inspector.has_table("user_table"):
            raise RuntimeError("Required user_table does not exist.")

        # Create only the new table
        if inspector.has_table(table_name):
            print("Table already exists:", table_name)
        else:
            AdvancedYieldPrediction.__table__.create(
                bind=engine,
                checkfirst=True
            )

            print("Table created successfully:", table_name)

        # Verify table structure
        inspector = inspect(engine)

        columns = inspector.get_columns(table_name)

        expected = {
            column.name
            for column in AdvancedYieldPrediction.__table__.columns
        }

        actual = {
            column["name"]
            for column in columns
        }

        missing = expected - actual

        if missing:
            raise RuntimeError(
                f"Missing database columns: {sorted(missing)}"
            )

        print("\nDATABASE TABLE STRUCTURE")
        print("-" * 65)

        for column in columns:
            print(
                f"{column['name']:<32}"
                f"{str(column['type'])}"
            )

        print("-" * 65)
        print("Total columns:", len(columns))

        # Verify foreign key
        foreign_keys = inspector.get_foreign_keys(table_name)

        print("\nFOREIGN KEYS")

        for foreign_key in foreign_keys:
            print(
                foreign_key["constrained_columns"],
                "->",
                foreign_key["referred_table"],
                foreign_key["referred_columns"]
            )

        # Verify indexes
        indexes = inspector.get_indexes(table_name)

        print("\nDATABASE INDEXES")

        for index in indexes:
            print(
                index["name"],
                "->",
                index["column_names"]
            )

        print("\n" + "=" * 65)
        print("DATABASE SETUP COMPLETED")
        print("=" * 65)

    except Exception as error:
        print("\nDATABASE SETUP FAILED")
        print("Error:", str(error))
        raise SystemExit(1)


if __name__ == "__main__":
    create_table()
