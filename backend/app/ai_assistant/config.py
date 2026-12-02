import os


def _enabled(name: str, default: bool = False) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().casefold() in {"1", "true", "yes", "on"}


def _positive_int(name: str, default: int, maximum: int) -> int:
    try:
        value = int(os.getenv(name, str(default)))
    except ValueError:
        return default
    return min(max(value, 1), maximum)


def assistant_enabled() -> bool:
    return _enabled("AI_ASSISTANT_ENABLED") and bool(api_key())


def voice_enabled() -> bool:
    return _enabled("AI_VOICE_ENABLED") and assistant_enabled()


def api_key() -> str:
    return os.getenv("GEMINI_API_KEY", "").strip()


def text_model() -> str:
    return os.getenv("GEMINI_MODEL", "gemini-3.8-flash").strip()


def live_model() -> str:
    return os.getenv("GEMINI_LIVE_MODEL", "gemini-3.8-live").strip()


def max_conversation_messages() -> int:
    return _positive_int("AI_MAX_CONVERSATION_MESSAGES", 30, 60)


def request_timeout_seconds() -> int:
    return _positive_int("AI_REQUEST_TIMEOUT", 60, 120)
