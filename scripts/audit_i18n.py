import glob
import re
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
LOCALIZATION = ROOT / "frontend" / "src" / "utils" / "localization.js"


def extract_section(text: str, name: str) -> set[str]:
    match = re.search(rf"{name}\s*=\s*\{{([\s\S]*?)\n\}};\s*\n", text)
    if not match:
        return set()
    section = match.group(1)
    result = set()
    for key in re.findall(r'^\s*(?:["\']([^"\']+)["\']|([A-Za-z][A-Za-z0-9 /&()_-]*))\s*:', section, re.M):
        result.add((key[0] or key[1]).strip().lower())
    return result


def extract_canonical_values() -> set[str]:
    values = set()
    for filename in glob.glob(str(ROOT / "**" / "*.csv"), recursive=True):
        try:
            frame = pd.read_csv(filename, low_memory=False)
        except Exception:
            continue
        for column in ("crop", "Crop", "commodity", "Commodity", "District", "district", "season", "Season"):
            if column in frame:
                values.update(str(value).strip() for value in frame[column].dropna() if str(value).strip())
    return values


def main() -> int:
    text = LOCALIZATION.read_text(encoding="utf-8")
    crops = extract_section(text, "cropTranslations")
    districts = extract_section(text, "districtTranslations")
    seasons = extract_section(text, "seasonTranslations")

    canonical = extract_canonical_values()
    missing = sorted(
        value for value in canonical
        if value.lower() not in (crops | districts | seasons)
    )

    print(f"Canonical CSV values audited: {len(canonical)}")
    print(f"Crop/district/season dictionary entries: {len(crops | districts | seasons)}")
    print(f"Missing exact dictionary entries: {len(missing)}")
    for value in missing[:100]:
        print(f"  - {value}")
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())
