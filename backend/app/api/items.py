from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.item import Item, ItemType, ItemStatus
from app.schemas.item import ItemResponse
from app.utils.image_processor import process_and_save_image
from app.services.matching_service import process_item_and_find_matches

router = APIRouter(prefix="/items", tags=["Items"])

@router.post("/report", response_model=ItemResponse, status_code=status.HTTP_201_CREATED)
def report_item(
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    item_type: ItemType = Form(...),
    location: str = Form(...),
    date_lost_found: str = Form(...),
    image: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submits a new Lost or Found item report with optional image file upload.
    Generates text & image embeddings, indexes into FAISS, and runs matching engine.
    """
    image_url = None
    if image and image.filename:
        image_url = process_and_save_image(image)

    new_item = Item(
        user_id=current_user.id,
        title=title,
        description=description,
        category=category,
        item_type=item_type,
        location=location,
        date_lost_found=date_lost_found,
        image_url=image_url,
        status=ItemStatus.OPEN
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    # Trigger AI embedding generation, FAISS indexing, and matching
    process_item_and_find_matches(db, new_item)

    return new_item

@router.get("/", response_model=List[ItemResponse])
def list_items(
    item_type: Optional[ItemType] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves all reported items with optional filtering by type, category, or search term."""
    query = db.query(Item).filter(Item.status == ItemStatus.OPEN)

    if item_type:
        query = query.filter(Item.item_type == item_type)
    if category:
        query = query.filter(Item.category.ilike(f"%{category}%"))
    if search:
        query = query.filter(
            (Item.title.ilike(f"%{search}%")) | (Item.description.ilike(f"%{search}%"))
        )

    return query.order_by(Item.created_at.desc()).all()

@router.get("/user/my-items", response_model=List[ItemResponse])
def get_user_items(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieves all items reported by the currently authenticated user."""
    return db.query(Item).filter(Item.user_id == current_user.id).order_by(Item.created_at.desc()).all()

@router.get("/{item_id}", response_model=ItemResponse)
def get_item_detail(item_id: int, db: Session = Depends(get_db)):
    """Retrieves detailed information for a specific item by ID."""
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    return item

@router.put("/{item_id}/resolve", response_model=ItemResponse)
def resolve_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Marks an item report as resolved."""
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    if item.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to edit this item")

    item.status = ItemStatus.RESOLVED
    db.commit()
    db.refresh(item)
    return item
