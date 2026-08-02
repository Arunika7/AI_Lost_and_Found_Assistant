from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.item import Item
from app.models.match import Match
from app.services.groq_service import (
    enrich_description_with_groq,
    generate_verification_questions_with_groq,
    chat_with_groq_ai_assistant,
    analyze_image_with_groq_vision
)

router = APIRouter(prefix="/ai", tags=["Groq AI"])

class EnrichRequest(BaseModel):
    title: str
    category: str
    description: str

class ChatRequest(BaseModel):
    message: str

@router.post("/enrich")
def enrich_description(req: EnrichRequest):
    """Enriches and standardizes raw item descriptions using Groq Llama-3.3-70b."""
    enriched = enrich_description_with_groq(
        title=req.title,
        category=req.category,
        raw_description=req.description
    )
    return {"enriched_description": enriched}

@router.post("/chat")
def ai_chatbot(req: ChatRequest, db: Session = Depends(get_db)):
    """Conversational Groq AI Assistant for lost/found inquiries."""
    active_items = db.query(Item).filter(Item.status == "OPEN").limit(15).all()
    items_summary = "\n".join([
        f"- [{item.item_type}] {item.title} ({item.category}) - Location: {item.location}"
        for item in active_items
    ])
    
    response_text = chat_with_groq_ai_assistant(req.message, items_summary)
    return {"reply": response_text}

@router.get("/verify-match/{match_id}")
def get_match_verification_questions(match_id: int, db: Session = Depends(get_db)):
    """Generates 3 ownership security verification questions for a matched pair."""
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match record not found")

    questions = generate_verification_questions_with_groq(
        lost_title=match.lost_item.title,
        lost_desc=match.lost_item.description,
        found_title=match.found_item.title,
        found_desc=match.found_item.description
    )
    
    return {
        "match_id": match_id,
        "confidence_score": match.confidence_score,
        "verification_questions": questions
    }

@router.post("/analyze-image")
def analyze_uploaded_image(
    image: UploadFile = File(...)
):
    """
    Analyzes an uploaded image file using Groq Llama-3.2-11b-vision 
    to automatically suggest title, category, and visual descriptions.
    """
    try:
        # Read the file bytes
        image_bytes = image.file.read()
        
        # Invoke LLM Vision analyzer
        result = analyze_image_with_groq_vision(image_bytes, filename=image.filename)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process image: {e}"
        )
