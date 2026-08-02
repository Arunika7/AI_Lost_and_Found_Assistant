from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.item import Item
from app.models.match import Match
from app.schemas.match import MatchResponse

router = APIRouter(prefix="/matches", tags=["Matches"])

@router.get("/my-matches", response_model=List[MatchResponse])
def get_user_matches(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieves all high-confidence AI matches associated with items owned by the current user."""
    user_item_ids = [item.id for item in db.query(Item.id).filter(Item.user_id == current_user.id).all()]
    
    if not user_item_ids:
        return []

    matches = db.query(Match).filter(
        (Match.lost_item_id.in_(user_item_ids)) | (Match.found_item_id.in_(user_item_ids))
    ).order_by(Match.confidence_score.desc()).all()

    return matches
