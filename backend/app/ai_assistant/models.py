from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Column, DateTime, ForeignKey, JSON, String

from app.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class AssistantConversation(Base):
    __tablename__ = "ai_assistant_conversations"

    conversation_id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    user_id = Column(
        ForeignKey("user_table.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title = Column(String(120), nullable=False, default="New conversation")
    language = Column(String(5), nullable=False, default="en")
    messages = Column(JSON, nullable=False, default=list)
    created_at = Column(DateTime, nullable=False, default=utc_now)
    updated_at = Column(DateTime, nullable=False, default=utc_now, onupdate=utc_now)
