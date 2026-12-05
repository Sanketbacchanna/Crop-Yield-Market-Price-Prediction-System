import logging
from types import SimpleNamespace

import pytest
from google.genai import types

from app.ai_assistant.gemini_provider import (
    AIProviderError,
    GeminiTextProvider,
)


class ProviderClientError(Exception):
    status_code = 400
    message = "Invalid request configuration"


class FailingModels:
    def generate_content(self, **_kwargs):
        raise ProviderClientError(ProviderClientError.message)


class FakeClient:
    models = FailingModels()


class CapturingModels:
    def generate_content(self, **kwargs):
        self.config = kwargs["config"]
        return SimpleNamespace(candidates=[], text="Hello, farmer.")


class CapturingClient:
    def __init__(self):
        self.models = CapturingModels()


def test_gemini_provider_logs_provider_error_message(caplog):
    provider = GeminiTextProvider(client=FakeClient())

    with caplog.at_level(logging.WARNING, logger="app.ai_assistant.gemini_provider"):
        with pytest.raises(AIProviderError):
            provider.answer(
                message="What can I grow?",
                history=[],
                language="en",
                db=None,
                location=None,
                farm_context={},
            )

    assert "reason=Invalid request configuration" in caplog.text


def test_gemini_provider_uses_low_thinking_level():
    client = CapturingClient()
    provider = GeminiTextProvider(client=client)

    result = provider.answer(
        message="What can I grow?",
        history=[],
        language="en",
        db=None,
        location=None,
        farm_context={},
    )

    assert result["answer"] == "Hello, farmer."
    assert (
        client.models.config.thinking_config.thinking_level
        == types.ThinkingLevel.LOW
    )
