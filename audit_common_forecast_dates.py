from pathlib import Path

try:
    import duckdb  # pyright: ignore[reportMissingImports]
except ModuleNotFoundError as exc:
    raise SystemExit(
        "The 'duckdb' package is required. Install it with: python -m pip install duckdb"
    ) from exc


PROJECT_ROOT = Path(__file__).resolve().parent

FEATURE_PATH = (
    PROJECT_ROOT
    / "ml"
    / "market_price_data"
    / "mandi_timeseries_features.parquet"
)

connection = duckdb.connect(database=":memory:")

connection.execute("SET memory_limit='512MB'")
connection.execute("SET threads=2")


print("=" * 70)
print("COMMON FORECAST ORIGIN AUDIT")
print("=" * 70)


TEST_CASES = [
    {
        "district": "Shivamogga",
        "commodity_id": "3:Rice",
        "market_id": "historical:Shivamogga:Shimoga",
        "variety": "Coarse",
        "grade": "FAQ",
    },
    {
        "district": "Udupi",
        "commodity_id": "140:Arecanut (Betelnut/Supari)",
        "market_id": "historical:Udupi:Karkala",
        "variety": "New Variety",
        "grade": "FAQ",
    },
]


try:
    for selection in TEST_CASES:

        print("\n" + "-" * 70)
        print("District:", selection["district"])
        print("Commodity:", selection["commodity_id"])
        print("Market:", selection["market_id"])
        print("-" * 70)

        connection.execute(
            """
            CREATE OR REPLACE TEMP TABLE selected_series AS
            SELECT *
            FROM read_parquet(?)
            WHERE district_name = ?
              AND commodity_id = ?
              AND market_id = ?
              AND COALESCE(variety, '') = ?
              AND COALESCE(grade, '') = ?
              AND arrival_date >= DATE '2025-01-01'
              AND sufficient_recent_history = TRUE
              AND modal_price > 0
            """,
            [
                str(FEATURE_PATH),
                selection["district"],
                selection["commodity_id"],
                selection["market_id"],
                selection["variety"],
                selection["grade"],
            ],
        )

        summary = connection.execute(
            """
            SELECT
                COUNT(*) AS total_test_origins,

                COUNT(*) FILTER (
                    WHERE eligible_7 = TRUE
                      AND target_7 > 0
                      AND target_date_7 <= DATE '2026-04-20'
                ) AS eligible_7_days,

                COUNT(*) FILTER (
                    WHERE eligible_15 = TRUE
                      AND target_15 > 0
                      AND target_date_15 <= DATE '2026-04-20'
                ) AS eligible_15_days,

                COUNT(*) FILTER (
                    WHERE eligible_30 = TRUE
                      AND target_30 > 0
                      AND target_date_30 <= DATE '2026-04-20'
                ) AS eligible_30_days,

                COUNT(*) FILTER (
                    WHERE eligible_7 = TRUE
                      AND eligible_15 = TRUE
                      AND target_7 > 0
                      AND target_15 > 0
                      AND target_date_15 <= DATE '2026-04-20'
                      AND target_date_7 <= DATE '2026-04-20'
                ) AS common_7_15_days,

                COUNT(*) FILTER (
                    WHERE eligible_7 = TRUE
                      AND eligible_15 = TRUE
                      AND eligible_30 = TRUE
                      AND target_7 > 0
                      AND target_15 > 0
                      AND target_30 > 0
                      AND target_date_7 <= DATE '2026-04-20'
                      AND target_date_15 <= DATE '2026-04-20'
                      AND target_date_30 <= DATE '2026-04-20'
                ) AS common_all_horizons

            FROM selected_series
            """
        ).fetchdf()

        print("\nFORECAST ORIGIN SUMMARY")
        print(summary.to_string(index=False))

        common_dates = connection.execute(
            """
            SELECT
                arrival_date AS origin_date,
                modal_price AS reference_price,
                target_date_7,
                target_7,
                target_date_15,
                target_15,
                target_date_30,
                target_30
            FROM selected_series
            WHERE eligible_7 = TRUE
              AND eligible_15 = TRUE
              AND eligible_30 = TRUE
              AND target_7 > 0
              AND target_15 > 0
              AND target_30 > 0
              AND target_date_7 <= DATE '2026-04-20'
              AND target_date_15 <= DATE '2026-04-20'
              AND target_date_30 <= DATE '2026-04-20'
            ORDER BY arrival_date DESC
            LIMIT 5
            """
        ).fetchdf()

        print("\nLATEST COMMON 7, 15 AND 30-DAY ORIGINS")

        if common_dates.empty:
            print("No common origin available.")
        else:
            print(common_dates.to_string(index=False))

        common_two = connection.execute(
            """
            SELECT
                arrival_date AS origin_date,
                modal_price AS reference_price,
                target_date_7,
                target_7,
                target_date_15,
                target_15
            FROM selected_series
            WHERE eligible_7 = TRUE
              AND eligible_15 = TRUE
              AND target_7 > 0
              AND target_15 > 0
              AND target_date_7 <= DATE '2026-04-20'
              AND target_date_15 <= DATE '2026-04-20'
            ORDER BY arrival_date DESC
            LIMIT 5
            """
        ).fetchdf()

        print("\nLATEST COMMON 7 AND 15-DAY ORIGINS")

        if common_two.empty:
            print("No common origin available.")
        else:
            print(common_two.to_string(index=False))

finally:
    connection.close()


print("\n" + "=" * 70)
print("COMMON FORECAST ORIGIN AUDIT COMPLETED")
print("=" * 70)