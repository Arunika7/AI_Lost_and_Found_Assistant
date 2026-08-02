import datetime
import enum
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from app.core.database import Base

class ItemType(str, enum.Enum):
    LOST = "LOST"
    FOUND = "FOUND"

class ItemStatus(str, enum.Enum):
    OPEN = "OPEN"
    RESOLVED = "RESOLVED"

class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(50), nullable=False, index=True)
    item_type = Column(SQLEnum(ItemType), nullable=False, index=True)
    location = Column(String(200), nullable=False)
    date_lost_found = Column(String(50), nullable=False)
    image_url = Column(String(500), nullable=True)
    status = Column(SQLEnum(ItemStatus), default=ItemStatus.OPEN, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    owner = relationship("User", back_populates="items")
    lost_matches = relationship("Match", foreign_keys="Match.lost_item_id", back_populates="lost_item", cascade="all, delete-orphan")
    found_matches = relationship("Match", foreign_keys="Match.found_item_id", back_populates="found_item", cascade="all, delete-orphan")
