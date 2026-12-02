from google.genai import types
import pytest

from app.ai_assistant.schemas import ChatRequest
from app.ai_assistant.tool_registry import (
    FUNCTION_DECLARATIONS,
    _canonical_crop,
    execute_tool,
)


def test_tool_schemas_are_accepted_by_genai_sdk():
    tool = types.Tool(function_declarations=FUNCTION_DECLARATIONS)

    assert len(tool.function_declarations) == 10
    assert tool.function_declarations[0].parameters.type == types.Type.OBJECT


def test_location_tools_return_permission_state_without_coordinates():
    weather = execute_tool("get_weather_information", {})
    mandis = execute_tool("get_nearest_mandis", {})

    assert weather == {"available": False, "needs_location_permission": True}
    assert mandis == {"available": False, "needs_location_permission": True}


def test_soil_guidance_tool_accepts_empty_arguments():
    result = execute_tool("get_soil_testing_guidance", {})

    assert result["measurement_available"] is False
    assert result["sources"]


def test_market_forecast_rejects_unsupported_horizon():
    result = execute_tool(
        "predict_market_price",
        {
            "district": "Mysuru",
            "commodity": "Rice",
            "horizon_days": 14,
        },
    )

    assert result["error"] == "Choose a supported forecast horizon: 7, 15, or 30 days."


def test_paddy_is_not_implicitly_mapped_to_rice(monkeypatch):
    monkeypatch.setattr(
        "app.ai_assistant.tool_registry.get_available_crops",
        lambda _district: ["Rice"],
    )

    try:
        _canonical_crop("paddy", "Example district")
    except ValueError as error:
        assert "not available" in str(error)
    else:
        raise AssertionError("Paddy must not be silently treated as rice.")


def test_chat_request_rejects_blank_content_and_unknown_fields():
    request_data = {
        "message": "  ",
        "conversation_id": "d1291663-8efc-42ad-aeef-16b2b4a09ddc",
    }
    with pytest.raises(ValueError):
        ChatRequest.model_validate(request_data)

    with pytest.raises(ValueError):
        ChatRequest.model_validate(
            {
                **request_data,
                "message": "What can I grow?",
                "unexpected": True,
            }
        )
