from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.item import Item, ItemType, ItemStatus
from app.models.match import Match

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats")
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Provides summary statistics for user dashboard analytics."""
    user_items = db.query(Item).filter(Item.user_id == current_user.id).all()
    user_item_ids = [item.id for item in user_items]

    total_lost = sum(1 for i in user_items if i.item_type == ItemType.LOST)
    total_found = sum(1 for i in user_items if i.item_type == ItemType.FOUND)
    total_resolved = sum(1 for i in user_items if i.status == ItemStatus.RESOLVED)

    total_matches = 0
    if user_item_ids:
        total_matches = db.query(Match).filter(
            (Match.lost_item_id.in_(user_item_ids)) | (Match.found_item_id.in_(user_item_ids))
        ).count()

    return {
        "user_name": current_user.full_name,
        "email": current_user.email,
        "total_lost": total_lost,
        "total_found": total_found,
        "total_resolved": total_resolved,
        "total_matches": total_matches,
        "recent_items_count": len(user_items)
    }
