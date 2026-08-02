from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.item import Item
from app.models.match import Match
from app.models.chat_message import ChatMessage
from app.schemas.match import MatchResponse
from app.schemas.chat import ChatMessageResponse, ChatMessageCreate
from app.services.matching_service import process_item_and_find_matches
from app.services.groq_service import (
    generate_verification_questions_with_groq,
    evaluate_verification_answers_with_groq
)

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

@router.post("/recalculate")
def recalculate_all_matches(db: Session = Depends(get_db)):
    """
    Scans all reported items in DB and recalculates AI embeddings & matches.
    Useful for populating matches for existing items.
    """
    all_items = db.query(Item).all()
    total_new_matches = 0

    for item in all_items:
        new_m = process_item_and_find_matches(db, item)
        total_new_matches += len(new_m)

    return {
        "status": "success",
        "processed_items": len(all_items),
        "new_matches_created": total_new_matches
    }

@router.get("/{match_id}/chat", response_model=List[ChatMessageResponse])
def get_match_chat(
    match_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieves all chat messages for a match.
    If the chat is newly opened, initializes it with the AI Moderator's system verification questions.
    """
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
        
    # Check authorization: user must own either the lost or found item
    if current_user.id not in [match.lost_item.user_id, match.found_item.user_id]:
        raise HTTPException(status_code=403, detail="Not authorized to access this chat")
        
    messages = db.query(ChatMessage).filter(ChatMessage.match_id == match_id).order_by(ChatMessage.created_at.asc()).all()
    
    if not messages:
        # Initialize chat with AI moderator questions
        try:
            questions_list = generate_verification_questions_with_groq(
                lost_title=match.lost_item.title,
                lost_desc=match.lost_item.description,
                found_title=match.found_item.title,
                found_desc=match.found_item.description
            )
        except Exception as e:
            print(f"Error generating verification questions: {e}")
            questions_list = [
                "Can you describe the brand, color, or shape of the item?",
                "Are there any identifying marks, stickers, or scratches on it?",
                "What was inside or attached to the item (e.g. keychains, cards)?"
            ]
            
        init_message = (
            "🤖 **AI Moderator**: Welcome to the secure Match Verification Chat!\n\n"
            "Before direct coordinator messaging is unlocked, "
            "the claimant (Lost Item Owner) must answer these 3 security questions to prove ownership:\n\n"
            f"1. *{questions_list[0]}*\n"
            f"2. *{questions_list[1]}*\n"
            f"3. *{questions_list[2]}*\n\n"
            "Please reply in detail. Once you submit your answers, I will verify them against the secure report description."
        )
        
        system_msg = ChatMessage(
            match_id=match_id,
            sender_id=None, # None signifies AI Moderator
            message=init_message,
            is_system=True
        )
        db.add(system_msg)
        db.commit()
        db.refresh(system_msg)
        messages = [system_msg]
        
    return messages

@router.post("/{match_id}/chat", response_model=ChatMessageResponse)
def send_chat_message(
    match_id: int,
    req: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Sends a message in the match chat.
    If the match is unverified, evaluates the answers using Groq Vision/LLM.
    If verified, enables regular peer-to-peer chat.
    """
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
        
    if current_user.id not in [match.lost_item.user_id, match.found_item.user_id]:
        raise HTTPException(status_code=403, detail="Not authorized to message in this chat")
        
    # Save the user's message
    user_msg = ChatMessage(
        match_id=match_id,
        sender_id=current_user.id,
        message=req.message,
        is_system=False
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)
    
    # If the match is not verified yet, and the sender is the claimant (lost item owner)
    if not match.is_verified and current_user.id == match.lost_item.user_id:
        # Fetch the system message that asked the questions
        system_msg = db.query(ChatMessage).filter(
            ChatMessage.match_id == match_id,
            ChatMessage.is_system == True
        ).order_by(ChatMessage.created_at.asc()).first()
        
        # Evaluate user answers using Groq service
        eval_result = evaluate_verification_answers_with_groq(
            found_desc=match.found_item.description,
            questions_text=system_msg.message if system_msg else "Verify the item attributes.",
            user_answers=req.message
        )
        
        if eval_result.get("verified", False):
            # Update match verification state
            match.is_verified = True
            db.commit()
            
            # Post success system message
            ai_reply = (
                f"🤖 **AI Moderator**: ✅ **Verification Succeeded!**\n\n"
                f"{eval_result.get('explanation')}\n\n"
                f"🎉 **Ownership Confirmed.** Direct messaging is now unlocked! "
                f"You can now coordinate meeting times and handover details directly below.\n\n"
                f"📍 *Secure Founder Notes*:\n"
                f"- **Founder Name**: {match.found_item.user.full_name}\n"
                f"- **Founder Email**: {match.found_item.user.email}\n"
                f"- **Found Location**: {match.found_item.location}"
            )
            system_success_msg = ChatMessage(
                match_id=match_id,
                sender_id=None,
                message=ai_reply,
                is_system=True
            )
            db.add(system_success_msg)
            db.commit()
        else:
            # Post failure system message
            ai_reply = (
                f"🤖 **AI Moderator**: ❌ **Verification Failed.**\n\n"
                f"{eval_result.get('explanation')}\n\n"
                f"Please check your details and try again with more specific attributes, or contact the admin office."
            )
            system_fail_msg = ChatMessage(
                match_id=match_id,
                sender_id=None,
                message=ai_reply,
                is_system=True
            )
            db.add(system_fail_msg)
            db.commit()
            
    return user_msg
