from collections import defaultdict, deque
import logging
import threading
import time
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.ai_assistant.config import (
    assistant_enabled,
    max_conversation_messages,
    voice_enabled,
)
from app.ai_assistant.gemini_provider import AIProviderError
from app.ai_assistant.models import AssistantConversation, utc_now
from app.ai_assistant.schemas import (
    AssistantResponse,
    ChatRequest,
    ConversationCreateRequest,
)
from app.ai_assistant.service import (
    SUGGESTED_QUESTIONS,
    generate_response,
)
from app.auth import get_current_user
from app.database import get_db
from app.models.user import User


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ai-assistant", tags=["AgriAI Assistant"])
_request_times: dict[int, deque] = defaultdict(deque)
_request_lock = threading.Lock()
_RATE_LIMIT = 12
_RATE_WINDOW_SECONDS = 60


def _enforce_rate_limit(user_id: int) -> None:
    now = time.monotonic()
    with _request_lock:
        requests = _request_times[user_id]
        while requests and now - requests[0] > _RATE_WINDOW_SECONDS:
            requests.popleft()
        if len(requests) >= _RATE_LIMIT:
            raise HTTPException(
                status_code=429,
                detail="Too many assistant requests. Please wait a moment.",
            )
        requests.append(now)


def _owned_conversation(
    db: Session,
    conversation_id: UUID,
    user_id: int,
) -> AssistantConversation:
    conversation = (
        db.query(AssistantConversation)
        .filter(
            AssistantConversation.conversation_id == str(conversation_id),
            AssistantConversation.user_id == user_id,
        )
        .first()
    )
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return conversation


def _conversation_response(conversation: AssistantConversation) -> dict:
    return {
        "conversation_id": conversation.conversation_id,
        "title": conversation.title,
        "language": conversation.language,
        "messages": conversation.messages or [],
        "created_at": conversation.created_at.isoformat(),
        "updated_at": conversation.updated_at.isoformat(),
    }


def _ensure_enabled() -> None:
    if not assistant_enabled():
        raise HTTPException(
            status_code=503,
            detail="AgriAI is not configured. Ask the administrator to enable the assistant.",
        )


@router.get("/status")
def get_status(language: str = "en"):
    enabled = assistant_enabled()
    return {
        "enabled": enabled,
        "text_available": enabled,
        "voice_available": enabled and voice_enabled(),
        "languages": ["en", "kn", "hi"],
        "provider": "Gemini" if enabled else None,
        "voice_mode": "Gemini Live" if enabled and voice_enabled() else None,
        "suggested_questions": SUGGESTED_QUESTIONS.get(
            language, SUGGESTED_QUESTIONS["en"]
        ),
    }


@router.post("/conversations", status_code=status.HTTP_201_CREATED)
def create_conversation(
    request: ConversationCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _enforce_rate_limit(current_user.user_id)
    conversation = AssistantConversation(
        conversation_id=str(uuid4()),
        user_id=current_user.user_id,
        title="New conversation",
        language=request.language,
        messages=[],
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    return _conversation_response(conversation)


@router.get("/conversations")
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conversations = (
        db.query(AssistantConversation)
        .filter(AssistantConversation.user_id == current_user.user_id)
        .order_by(AssistantConversation.updated_at.desc())
        .limit(50)
        .all()
    )
    return [_conversation_response(item) for item in conversations]


@router.get("/conversations/{conversation_id}")
def get_conversation(
    conversation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _conversation_response(
        _owned_conversation(db, conversation_id, current_user.user_id)
    )


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conversation = _owned_conversation(db, conversation_id, current_user.user_id)
    db.delete(conversation)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/chat", response_model=AssistantResponse)
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _ensure_enabled()
    _enforce_rate_limit(current_user.user_id)
    if not request.external_processing_consent:
        raise HTTPException(
            status_code=400,
            detail="Consent is required before sending text to the external AI provider.",
        )

    conversation = _owned_conversation(
        db,
        request.conversation_id,
        current_user.user_id,
    )
    previous_messages = conversation.messages or []
    max_messages = max_conversation_messages()
    history = previous_messages[-max_messages:]
    location = None
    if request.latitude is not None and request.longitude is not None:
        location = {
            "latitude": request.latitude,
            "longitude": request.longitude,
        }

    try:
        result = generate_response(
            message=request.message.strip(),
            history=history,
            language=request.language,
            db=db,
            location=location,
            farm_context=request.farm_context.model_dump(exclude_none=True),
        )
    except AIProviderError as error:
        if error.status_code == 429:
            raise HTTPException(
                status_code=429,
                detail="The AI provider is rate-limiting requests. Please try again shortly.",
            ) from error
        logger.warning("AgriAI response unavailable: %s", error)
        raise HTTPException(
            status_code=502,
            detail="AgriAI could not complete this request. Please try again.",
        ) from error

    conversation.language = request.language
    if not previous_messages:
        conversation.title = request.message.strip()[:120]
    appended = [
        {
            "role": "user",
            "content": request.message.strip(),
            "created_at": utc_now().isoformat(),
        },
        {
            "role": "assistant",
            "content": result["answer"],
            "created_at": utc_now().isoformat(),
            "relevant_data": result["relevant_data"],
            "data_sources": result["data_sources"],
            "source_links": result["source_links"],
            "data_timestamp": result["data_timestamp"],
            "limitations": result["limitations"],
            "navigation_links": result["navigation_links"],
            "suggested_questions": result["suggested_questions"],
        },
    ]
    conversation.messages = (previous_messages + appended)[-max_messages:]
    conversation.updated_at = utc_now()
    db.commit()
    return {
        **result,
        "conversation_id": conversation.conversation_id,
    }


@router.get("/voice/languages")
def get_voice_languages():
    return {
        "provider": "Gemini Live",
        "available": voice_enabled(),
        "languages": [
            {"code": "en", "locale": "en-IN", "name": "English"},
            {"code": "kn", "locale": "kn", "name": "Kannada"},
            {"code": "hi", "locale": "hi-IN", "name": "Hindi"},
        ],
    }


@router.post(
    "/voice/session",
    dependencies=[Depends(get_current_user)],
)
def create_voice_session():
    if not voice_enabled():
        raise HTTPException(
            status_code=503,
            detail="Gemini Live voice is not enabled for this deployment.",
        )
    return {
        "websocket_path": "/ai-assistant/voice/live",
        "expires_in_seconds": 900,
        "requires_external_processing_consent": True,
    }
