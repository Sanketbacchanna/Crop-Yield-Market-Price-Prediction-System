import re
from pathlib import Path

import duckdb
import joblib

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend" / "src"
LOCALIZATION = FRONTEND / "utils" / "localization.js"
LOCATIONS = FRONTEND / "utils" / "karnatakaWeatherLocations.js"
YIELD_MODEL = ROOT / "ml" / "deployment_artifacts" / "deployment_yield_model.joblib"
MARKET_DATA = ROOT / "ml" / "market_price_data" / "karnataka_mandi_unified.parquet"


def normalize(value: str) -> str:
    value = re.sub(r"[()_]", " ", str(value).strip().lower())
    value = re.sub(r"\s*&\s*", " and ", value)
    return re.sub(r"\s+", " ", value).strip()


def extract_language_keys(text: str, object_name: str, language: str = "kn") -> set[str]:
    match = re.search(rf"{object_name}\s*=\s*\{{([\s\S]*?)\n\}};", text)
    if not match:
        return set()

    section = match.group(1)
    language_match = re.search(
        rf"\b{language}:\s*\{{([\s\S]*?)\n\s*\}},",
        section,
    )
    if not language_match:
        return set()

    keys = set()
    for line in language_match.group(1).splitlines():
        quoted = re.match(r"""\s*(["'])(.*?)\1\s*:""", line)
        bare = re.match(r"\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*:", line)
        if quoted:
            keys.add(normalize(quoted.group(2)))
        elif bare:
            keys.add(normalize(bare.group(1)))
    return keys


def extract_taluks() -> set[str]:
    text = LOCATIONS.read_text(encoding="utf-8")
    match = re.search(r"const DISTRICTS\s*=\s*\{([\s\S]*?)\n\};", text)
    if not match:
        raise ValueError("Could not find the Karnataka district and taluk directory.")

    taluks = set()
    for values in re.findall(r":\s*\[([^\]]*)\]", match.group(1)):
        taluks.update(normalize(value) for value in re.findall(r'"([^"]+)"', values))
    return taluks


def extract_canonical_options() -> tuple[set[str], set[str], set[str], int, int]:
    model = joblib.load(YIELD_MODEL)
    model_crops = {normalize(value) for value in model["crops"]}
    crops = set(model_crops)
    districts = {normalize(value) for value in model["districts"]}
    seasons = {normalize(key[2]) for key in model["profiles"]}

    connection = duckdb.connect(database=":memory:")
    try:
        rows = connection.execute(
            """
            SELECT DISTINCT district_name, display_name
            FROM read_parquet(?)
            WHERE mapping_complete = TRUE
              AND price_valid = TRUE
              AND date_valid = TRUE
              AND district_name IS NOT NULL
              AND display_name IS NOT NULL
            """,
            [str(MARKET_DATA)],
        ).fetchall()
    finally:
        connection.close()

    districts.update(normalize(district) for district, _ in rows)
    market_commodities = {normalize(display_name) for _, display_name in rows}
    crops.update(market_commodities)
    return crops, districts, seasons, len(model_crops), len(market_commodities)


def main() -> int:
    text = LOCALIZATION.read_text(encoding="utf-8")
    crop_keys = extract_language_keys(text, "cropTranslations")
    crop_keys.update(extract_language_keys(text, "marketCommodityTranslations"))
    district_keys = extract_language_keys(text, "districtTranslations")
    season_keys = extract_language_keys(text, "seasonTranslations")

    crops, districts, seasons, model_crop_count, market_commodity_count = extract_canonical_options()
    missing = []
    missing.extend(("crop or market commodity", value) for value in sorted(crops - crop_keys))
    missing.extend(("district", value) for value in sorted(districts - district_keys))
    missing.extend(("season", value) for value in sorted(seasons - season_keys))

    taluks = extract_taluks()
    taluk_fallback_ready = (
        "knownTaluks.add(normalizeLocalizedValue(taluk.name))" in text
        and "transliterateKannadaName(value)" in text
    )
    if not taluk_fallback_ready:
        missing.extend(("taluk", value) for value in sorted(taluks))

    print(f"Yield-model crops: {model_crop_count}")
    print(f"Market commodities: {market_commodity_count}")
    print(f"Districts: {len(districts)}")
    print(f"Seasons: {len(seasons)}")
    print(f"Karnataka taluks covered by Kannada transliteration: {len(taluks) if taluk_fallback_ready else 0}")
    print(f"Missing Kannada translations: {len(missing)}")
    for category, value in missing[:100]:
        print(f"  - {category}: {value}")
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())
