import datetime
from pydantic import BaseModel
from app.models.match import MatchStatus
from app.schemas.item import ItemResponse

class MatchResponse(BaseModel):
    id: int
    lost_item_id: int
    found_item_id: int
    confidence_score: float
    text_similarity: float
    image_similarity: float
    status: MatchStatus
    created_at: datetime.datetime
    lost_item: ItemResponse
    found_item: ItemResponse
    is_verified: bool

    class Config:
        from_attributes = True
