from datetime import date
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


LanguageCode = Literal["en", "kn", "hi"]


class AssistantContext(BaseModel):
    model_config = ConfigDict(extra="forbid")

    current_page: Literal[
        "dashboard",
        "farm-planner",
        "crop-recommendation",
        "yield-prediction",
        "market-price",
        "nearby-mandis",
        "weather",
        "prediction-history",
        "settings",
        "farmer-tools",
    ] | None = None
    district: str | None = Field(default=None, max_length=100)
    crop: str | None = Field(default=None, max_length=100)
    season: str | None = Field(default=None, max_length=45)
    area_acres: float | None = Field(default=None, gt=0, le=100000)
    market: str | None = Field(default=None, max_length=150)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str = Field(min_length=1, max_length=4000)
    conversation_id: UUID
    language: LanguageCode = "en"
    external_processing_consent: bool = False
    farm_context: AssistantContext = Field(default_factory=AssistantContext)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

    @field_validator("message")
    @classmethod
    def message_must_not_be_blank(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("Message cannot be blank.")
        return normalized


class ConversationCreateRequest(BaseModel):
    language: LanguageCode = "en"


class ConversationMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)
    created_at: date | None = None


class ConversationResponse(BaseModel):
    conversation_id: UUID
    title: str
    language: LanguageCode
    messages: list[dict]


class AssistantResponse(BaseModel):
    answer: str
    language: LanguageCode
    conversation_id: UUID
    relevant_data: list[dict] = Field(default_factory=list)
    data_sources: list[str] = Field(default_factory=list)
    source_links: list[dict] = Field(default_factory=list)
    data_timestamp: str | None = None
    suggested_questions: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)
    navigation_links: list[dict] = Field(default_factory=list)
