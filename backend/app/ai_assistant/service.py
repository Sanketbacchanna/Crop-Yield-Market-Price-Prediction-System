from app.ai_assistant.gemini_provider import GeminiTextProvider


SUGGESTED_QUESTIONS = {
    "en": [
        "Which crops are supported in my district?",
        "How much yield can I expect from one acre?",
        "Show the latest mandi prices",
    ],
    "kn": [
        "ನನ್ನ ಜಿಲ್ಲೆಯಲ್ಲಿ ಯಾವ ಬೆಳೆಗಳಿಗೆ ದತ್ತಾಂಶ ಲಭ್ಯವಿದೆ?",
        "ಒಂದು ಎಕರೆಯಲ್ಲಿ ಎಷ್ಟು ಇಳುವರಿ ಅಂದಾಜಿಸಲಾಗಿದೆ?",
        "ಇತ್ತೀಚಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ತೋರಿಸಿ",
    ],
    "hi": [
        "मेरे ज़िले में किन फसलों का डेटा उपलब्ध है?",
        "एक एकड़ में कितनी उपज का अनुमान है?",
        "नवीनतम मंडी भाव दिखाएँ",
    ],
}


def _find_values(data: dict, key: str) -> list:
    found = []
    if isinstance(data, dict):
        for item_key, value in data.items():
            if item_key == key and value not in (None, "", [], {}):
                found.append(value)
            found.extend(_find_values(value, key))
    elif isinstance(data, list):
        for item in data:
            found.extend(_find_values(item, key))
    return found


def _metadata(tool_data: list[dict]) -> dict:
    results = [entry.get("result", {}) for entry in tool_data]
    sources = []
    source_links = []
    for result in results:
        for key in ("source", "sources", "data_source", "source_name"):
            for value in _find_values(result, key):
                values = value if isinstance(value, list) else [value]
                for source in values:
                    if isinstance(source, dict):
                        url = source.get("url")
                        title = source.get("title") or url
                        if (
                            isinstance(url, str)
                            and url.startswith("https://")
                            and isinstance(title, str)
                        ):
                            link = {"label": title, "url": url}
                            if link not in source_links:
                                source_links.append(link)
                            source = None
                        else:
                            source = title
                    if isinstance(source, str) and source not in sources:
                        sources.append(source)

    limitations = []
    for key in ("warning", "warnings", "limitations", "coverage_note"):
        for value in results:
            for found in _find_values(value, key):
                items = found if isinstance(found, list) else [found]
                for item in items:
                    if isinstance(item, str) and item not in limitations:
                        limitations.append(item)

    timestamps = []
    for key in ("latest_date", "arrival_date", "updated_at", "as_of_date"):
        timestamps.extend(_find_values(results, key))
    timestamp = next((str(value) for value in timestamps if value), None)

    navigation = []
    for result in results:
        for value in _find_values(result, "navigation"):
            if isinstance(value, dict) and value not in navigation:
                navigation.append(value)

    return {
        "relevant_data": results[:5],
        "data_sources": sources[:8],
        "source_links": source_links[:8],
        "data_timestamp": timestamp,
        "limitations": limitations[:8],
        "navigation_links": navigation[:5],
    }


def generate_response(
    *,
    message: str,
    history: list[dict],
    language: str,
    db,
    location: dict | None,
    farm_context: dict,
    provider=None,
) -> dict:
    active_provider = provider or GeminiTextProvider()
    result = active_provider.answer(
        message=message,
        history=history,
        language=language,
        db=db,
        location=location,
        farm_context=farm_context,
    )
    metadata = _metadata(result.get("tool_data", []))
    return {
        "answer": result["answer"],
        "language": language,
        **metadata,
        "suggested_questions": SUGGESTED_QUESTIONS.get(
            language, SUGGESTED_QUESTIONS["en"]
        ),
    }
