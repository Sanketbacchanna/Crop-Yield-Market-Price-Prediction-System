
import os
from pathlib import Path

import requests
from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parent

ENV_FILE = ROOT / "backend" / ".env"

load_dotenv(ENV_FILE, override=True)

API_KEY = os.getenv("DATA_GOV_API_KEY")

if not API_KEY:
    raise RuntimeError("DATA_GOV_API_KEY is missing.")

RESOURCES = {
    "Existing API":
        "35985678-0d79-46b4-9ed6-6f13308a1d24",

    "Alternative API":
        "9ef84268-d588-465a-a308-a864a43d0070"
}

BASE_URL = "https://api.data.gov.in/resource"

print("=" * 70)
print("GOVERNMENT MANDI API CONNECTIVITY TEST")
print("=" * 70)

print("API key configured:", bool(API_KEY))


def test_resource(name, resource_id):

    print("\n" + "=" * 70)
    print(name)
    print("=" * 70)

    url = f"{BASE_URL}/{resource_id}"

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 5,
        "offset": 0,
        "filters[State]": "Karnataka"
    }

    print("Resource ID:", resource_id)

    try:

        response = requests.get(
            url,
            params=params,
            timeout=(15, 60)
        )

        print("HTTP status:", response.status_code)

        print(
            "Response time:",
            round(response.elapsed.total_seconds(), 2),
            "seconds"
        )

        if response.status_code != 200:
            print("API request unsuccessful.")
            return

        data = response.json()

        if not isinstance(data, dict):
            print("Unexpected response format.")
            return

        print("Title:", data.get("title"))
        print("Description:", data.get("desc"))
        print("Total available:", data.get("total"))
        print("Count:", data.get("count"))
        print("Updated:", data.get("updated"))
        print("Message:", data.get("message"))

        fields = data.get("field") or []

        print("\nFIELD METADATA:")

        for field in fields:

            if isinstance(field, dict):

                print({
                    "id": field.get("id"),
                    "name": field.get("name"),
                    "type": field.get("type"),
                    "unit": field.get("unit")
                })

        records = data.get("records") or []

        print("\nRecords received:", len(records))

        if not records:
            print("No Karnataka records returned.")
            return

        print("\nAVAILABLE COLUMNS:")

        for column in records[0].keys():
            print("-", column)

        print("\nSAMPLE MARKET RECORDS:")

        for index, record in enumerate(records, 1):

            print(f"\nRecord {index}:")

            for key, value in record.items():

                print(f"{key}: {value}")

        print("\nAPI connectivity: SUCCESS")

    except requests.exceptions.Timeout:

        print("API request timed out.")

    except requests.exceptions.ConnectionError:

        print("Unable to connect to government API.")

    except requests.exceptions.RequestException as error:

        print("Request failed:", type(error).__name__)

    except ValueError:

        print("API returned invalid JSON.")


for name, resource_id in RESOURCES.items():

    test_resource(name, resource_id)


print("\n" + "=" * 70)
print("FINAL TEST SUMMARY")
print("=" * 70)

print("Resources tested:", len(RESOURCES))
print("Database records modified: 0")
print("Dataset files modified: 0")
print("API key printed: No")

print("\nAPI CONNECTIVITY TEST COMPLETED")
