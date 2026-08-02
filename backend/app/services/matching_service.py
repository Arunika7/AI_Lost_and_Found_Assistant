import numpy as np
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.item import Item, ItemType
from app.models.match import Match, MatchStatus
from app.services.text_embedding_service import generate_text_embedding
from app.services.image_embedding_service import generate_image_embedding
from app.services.faiss_service import faiss_manager
from app.services.notification_service import send_match_notification_email

def process_item_and_find_matches(db: Session, new_item: Item) -> list[Match]:
    """
    1. Generates text & image embeddings for the new item.
    2. Adds vectors to FAISS index.
    3. Performs vector similarity search against items of opposite type.
    4. Calculates weighted confidence score:
       Confidence = (text_sim * 0.45) + (image_sim * 0.55) if image present, else text_sim.
    5. If confidence >= 0.40, records match and sends email alert.
    """
    # 1. Generate text embedding
    text_emb = generate_text_embedding(
        title=new_item.title,
        category=new_item.category,
        description=new_item.description,
        location=new_item.location
    )
    
    # Add text embedding to FAISS
    faiss_manager.add_text_embedding(
        item_id=new_item.id,
        item_type=new_item.item_type.value,
        embedding=text_emb
    )

    # 2. Generate image embedding if image exists
    image_emb = None
    if new_item.image_url:
        image_emb = generate_image_embedding(new_item.image_url)
        if image_emb is not None:
            faiss_manager.add_image_embedding(
                item_id=new_item.id,
                item_type=new_item.item_type.value,
                embedding=image_emb
            )

    # 3. Search for text similarities against opposite items via FAISS
    text_results = faiss_manager.search_similar_text(
        item_type=new_item.item_type.value,
        query_embedding=text_emb,
        top_k=20
    )

    # Fallback to direct DB query if FAISS index is empty or top results missing
    opposite_type = ItemType.FOUND if new_item.item_type == ItemType.LOST else ItemType.LOST
    opposite_items = db.query(Item).filter(Item.item_type == opposite_type, Item.id != new_item.id).all()

    target_scores = {item_id: score for item_id, score in text_results}

    # Ensure all opposite items are evaluated for text similarity
    for target in opposite_items:
        if target.id not in target_scores:
            t_emb = generate_text_embedding(
                title=target.title,
                category=target.category,
                description=target.description,
                location=target.location
            )
            sim = float(np.dot(text_emb, t_emb))
            target_scores[target.id] = sim

    # Search for image similarities if image exists
    image_results_dict = {}
    if image_emb is not None:
        img_res = faiss_manager.search_similar_image(
            item_type=new_item.item_type.value,
            query_embedding=image_emb,
            top_k=20
        )
        image_results_dict = {item_id: score for item_id, score in img_res}

    created_matches = []

    for target_item_id, text_sim in target_scores.items():
        target_item = db.query(Item).filter(Item.id == target_item_id).first()
        if not target_item or target_item.id == new_item.id:
            continue

        image_sim = image_results_dict.get(target_item_id, 0.0)

        # 4. Calculate combined weighted confidence score
        if new_item.image_url and target_item.image_url and image_sim > 0:
            confidence = (text_sim * 0.45) + (image_sim * 0.55)
        else:
            confidence = text_sim

        # Ensure confidence is bounded between 0 and 1
        confidence = float(np.clip(confidence, 0.0, 1.0))
        text_sim = float(np.clip(text_sim, 0.0, 1.0))
        image_sim = float(np.clip(image_sim, 0.0, 1.0))

        # Check threshold (0.40 threshold for high sensitivity matching)
        if confidence >= 0.40:
            # Determine which is lost and which is found
            if new_item.item_type == ItemType.LOST:
                lost_item = new_item
                found_item = target_item
            else:
                lost_item = target_item
                found_item = new_item

            # Check if match already recorded
            existing_match = db.query(Match).filter(
                Match.lost_item_id == lost_item.id,
                Match.found_item_id == found_item.id
            ).first()

            if not existing_match:
                new_match = Match(
                    lost_item_id=lost_item.id,
                    found_item_id=found_item.id,
                    confidence_score=round(confidence, 4),
                    text_similarity=round(text_sim, 4),
                    image_similarity=round(image_sim, 4),
                    status=MatchStatus.NOTIFIED
                )
                db.add(new_match)
                db.commit()
                db.refresh(new_match)
                created_matches.append(new_match)

                # 5. Trigger automated email notification & in-app notifications
                owner = lost_item.owner
                founder = found_item.owner
                founder_contact = f"{founder.full_name} ({founder.email}" + (f", {founder.phone}" if founder.phone else "") + ")"
                
                # Create In-App Notification for Lost Item Owner
                from app.models.notification import Notification
                notif_owner = Notification(
                    user_id=owner.id,
                    title="🎉 Potential Match Found!",
                    message=f"AI detected a {round(confidence * 100)}% match for your lost item '{lost_item.title}' with found item '{found_item.title}'.",
                    match_id=new_match.id
                )
                db.add(notif_owner)

                # Create In-App Notification for Found Item Reporter
                notif_founder = Notification(
                    user_id=founder.id,
                    title="🔍 Item Match Identified!",
                    message=f"Your found item report '{found_item.title}' matches lost item '{lost_item.title}' ({round(confidence * 100)}% confidence).",
                    match_id=new_match.id
                )
                db.add(notif_founder)
                db.commit()

                send_match_notification_email(
                    to_email=owner.email,
                    owner_name=owner.full_name,
                    lost_title=lost_item.title,
                    found_title=found_item.title,
                    confidence_score=confidence,
                    founder_contact=founder_contact
                )

    return created_matches
