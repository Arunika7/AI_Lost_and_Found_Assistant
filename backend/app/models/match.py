import datetime
import enum
from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey, Enum as SQLEnum, Boolean
from sqlalchemy.orm import relationship
from app.core.database import Base

class MatchStatus(str, enum.Enum):
    PENDING = "PENDING"
    NOTIFIED = "NOTIFIED"
    RESOLVED = "RESOLVED"

class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    lost_item_id = Column(Integer, ForeignKey("items.id"), nullable=False)
    found_item_id = Column(Integer, ForeignKey("items.id"), nullable=False)
    confidence_score = Column(Float, nullable=False)
    text_similarity = Column(Float, nullable=False)
    image_similarity = Column(Float, nullable=False)
    status = Column(SQLEnum(MatchStatus), default=MatchStatus.PENDING, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    lost_item = relationship("Item", foreign_keys=[lost_item_id], back_populates="lost_matches")
    found_item = relationship("Item", foreign_keys=[found_item_id], back_populates="found_matches")
    chat_messages = relationship("ChatMessage", back_populates="match", cascade="all, delete-orphan")
