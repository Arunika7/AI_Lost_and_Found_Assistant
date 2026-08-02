import datetime
from typing import Optional
from pydantic import BaseModel
from app.models.item import ItemType, ItemStatus
from app.schemas.user import UserResponse

class ItemBase(BaseModel):
    title: str
    description: str
    category: str
    location: str
    date_lost_found: str

class ItemCreate(ItemBase):
    item_type: ItemType

class ItemResponse(ItemBase):
    id: int
    user_id: int
    item_type: ItemType
    image_url: Optional[str] = None
    status: ItemStatus
    created_at: datetime.datetime
    owner: UserResponse

    class Config:
        from_attributes = True
