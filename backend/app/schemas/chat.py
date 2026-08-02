from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ChatMessageCreate(BaseModel):
    message: str

class UserSummary(BaseModel):
    id: int
    full_name: str
    email: str

    class Config:
        from_attributes = True

class ChatMessageResponse(BaseModel):
    id: int
    match_id: int
    sender_id: Optional[int] = None
    message: str
    is_system: bool
    created_at: datetime
    sender: Optional[UserSummary] = None

    class Config:
        from_attributes = True
