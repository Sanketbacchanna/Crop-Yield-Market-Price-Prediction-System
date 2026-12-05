import logging

import pytest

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
