
import os
from pathlib import Path

import requests
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent

load_dotenv(ROOT / "backend" / ".env", override=True)

API_KEY = os.getenv("DATA_GOV_API_KEY")

if not API_KEY:
    raise RuntimeError("API key not configured.")

RESOURCES = {
    "Existing API": "35985678-0d79-46b4-9ed6-6f13308a1d24",
    "Alternative API": "9ef84268-d588-465a-a308-a864a43d0070"
}

print("=" * 70)
print("MINIMAL MANDI API TEST")
print("=" * 70)

for name, resource_id in RESOURCES.items():

    print(f"\nTesting: {name}")

    url = f"https://api.data.gov.in/resource/{resource_id}"

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 1,
        "offset": 0
    }

    try:
        response = requests.get(
            url,
            params=params,
            timeout=(15, 45)
        )

        print("HTTP status:", response.status_code)
        print("Response time:", response.elapsed.total_seconds())

        if response.status_code == 200:

            data = response.json()

            print("Title:", data.get("title"))
            print("Total records:", data.get("total"))
            print("Field metadata:", data.get("field"))

            records = data.get("records") or []

            print("Records received:", len(records))

            if records:
                print("Sample record:", records[0])

        else:
            print("API request unsuccessful.")

    except requests.exceptions.Timeout:
        print("Request timed out.")

    except requests.exceptions.RequestException as error:
        print("Request failed:", type(error).__name__)

    except ValueError:
        print("Invalid JSON response.")

print("\nTEST COMPLETED")
