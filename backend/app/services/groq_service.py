import os
from app.core.config import settings

def get_groq_client():
    api_key = settings.GROQ_API_KEY or os.environ.get("GROQ_API_KEY", "")
    if not api_key:
        return None
    try:
        from groq import Groq
        return Groq(api_key=api_key)
    except Exception as e:
        print(f"Error initializing Groq client: {e}")
        return None

def enrich_description_with_groq(title: str, category: str, raw_description: str) -> str:
    """
    Uses Groq LLM (Llama-3.3-70b-versatile) to extract structured key attributes 
    and expand item descriptions for superior vector embedding accuracy.
    """
    client = get_groq_client()
    if not client:
        # Fallback enrichment
        return f"{title} ({category}): {raw_description}. Attributes: Color, Brand, Distinctive features."

    prompt = f"""
You are an expert AI Assistant specializing in object recognition for a Lost & Found system.
Standardize and enrich the following item report description by identifying key attributes such as Brand, Model, Color, Material, Condition, and Distinctive Features.

Item Title: {title}
Category: {category}
User Description: {raw_description}

Return a concise, clean, 2-3 sentence enriched description highlighting specific physical and visual clues.
Do NOT include markdown headers or bullet points; return plain text only.
"""
    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=200
        )
        return completion.choices[0].message.content.strip()
    except Exception as e:
        print(f"Groq API call failed: {e}")
        return f"{title} ({category}): {raw_description}"

def generate_verification_questions_with_groq(lost_title: str, lost_desc: str, found_title: str, found_desc: str) -> list[str]:
    """
    Generates 3 security verification questions to confirm genuine item ownership.
    """
    client = get_groq_client()
    if not client:
        return [
            "What specific brand, logo, or manufacturer marking is on the item?",
            "Are there any unique scratches, stickers, keychains, or identifying marks?",
            "What specific contents, cards, or accessories were inside or attached?"
        ]

    prompt = f"""
A potential Lost & Found match was detected between a Lost Item and a Found Item.

Lost Item Title: {lost_title}
Lost Description: {lost_desc}

Found Item Title: {found_title}
Found Description: {found_desc}

Generate 3 concise, specific ownership verification questions that the person claiming to own the lost item should be able to answer to prove legitimate ownership (e.g., secret wallpaper, specific contents inside, unique scratch location, keychain detail).

Return exactly 3 numbered questions separated by newlines, with no intro text.
"""
    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4,
            max_tokens=250
        )
        output = completion.choices[0].message.content.strip().split("\n")
        questions = [q.strip() for q in output if q.strip()]
        return questions[:3] if len(questions) >= 3 else [
            "What specific brand or logo is on the item?",
            "Are there any unique scratches, stickers, or identifying marks?",
            "What contents or accessories were attached to the item?"
        ]
    except Exception as e:
        print(f"Groq verification questions API call failed: {e}")
        return [
            "What specific brand or logo is on the item?",
            "Are there any unique scratches, stickers, or identifying marks?",
            "What contents or accessories were attached to the item?"
        ]

def chat_with_groq_ai_assistant(user_message: str, items_summary: str) -> str:
    """
    Provides an interactive AI assistant for users to query lost/found items conversationally.
    """
    client = get_groq_client()
    if not client:
        return f"Hello! I am the AI Lost & Found Assistant. I received your message: '{user_message}'. To enable full Groq Llama 3 conversational AI responses, please add your GROQ_API_KEY in the backend configuration!"

    system_prompt = f"""
You are FindIt AI, the intelligent virtual assistant for a college campus Lost & Found system.
Your job is to help users locate lost items, explain how to file lost/found reports, and answer questions politely and accurately.

Currently Active Reported Items in Database:
{items_summary if items_summary else "No active items currently reported."}

Respond helpfully, concisely, and warmly. If a user asks about an item matching the active list above, point them to report or search for it.
"""
    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            temperature=0.5,
            max_tokens=300
        )
        return completion.choices[0].message.content.strip()
    except Exception as e:
        print(f"Groq chat API call failed: {e}")
        return f"I am having trouble connecting to Groq AI right now ({e}). Please try again shortly."

def analyze_image_with_groq_vision(image_bytes: bytes, filename: str = "") -> dict:
    """
    Attempts to analyze the image using Groq Vision API.
    If it fails (e.g. model decommissioned), falls back to standard text model using filename.
    """
    client = get_groq_client()
    if not client:
        return {
            "title": "Unidentified Item",
            "category": "Others",
            "description": "Please provide a description."
        }

    import base64
    import json
    
    # 1. Try Vision API
    try:
        # Encode image bytes to base64
        encoded = base64.b64encode(image_bytes).decode("utf-8")
        image_data_url = f"data:image/jpeg;base64,{encoded}"

        prompt = """
You are an expert AI Vision Assistant for a campus Lost & Found system.
Analyze the uploaded image of a lost or found item.
1. Determine what the object is and identify its brand, model, color, and unique markings.
2. Select the single best matching category from this list:
   - Electronics
   - Wallets & Cards
   - Keys & ID Cards
   - Jewelry & Watches
   - Clothing & Accessories
   - Books & Documents
   - Others

Return a JSON object with the following fields:
- "title": A concise, clear name for the item (e.g. "Black Leather Coach Wallet" or "iPhone 13 with Blue Case").
- "category": The exact category name from the list above.
- "description": A detailed, high-quality description containing color, brand, condition, and any distinct features (e.g., logo, stickers, broken screen, keychains) for precise similarity matching.

Do not include any explanation or markdown formatting outside the JSON object.
"""
        completion = client.chat.completions.create(
            model="llama-3.2-11b-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": image_data_url}}
                    ]
                }
            ],
            response_format={"type": "json_object"},
            temperature=0.2,
            max_tokens=300
        )
        content = completion.choices[0].message.content.strip()
        data = json.loads(content)
        # Standardize category in case the LLM returned something else
        valid_categories = ["Electronics", "Wallets & Cards", "Keys & ID Cards", "Jewelry & Watches", "Clothing & Accessories", "Books & Documents", "Others"]
        category = data.get("category", "Others")
        if category not in valid_categories:
            category = "Others"
        
        return {
            "title": data.get("title", "Unidentified Item"),
            "category": category,
            "description": data.get("description", "No details extracted.")
        }
    except Exception as e:
        print(f"Groq Vision API call failed (falling back to text model): {e}")
        
        # 2. Fallback: Parse details using standard text model based on filename clues
        cleaned_filename = filename.replace("_", " ").replace("-", " ").split(".")[0]
        if not cleaned_filename or cleaned_filename.lower() in ["image", "photo", "upload", "pic", "captured", "tmp", "blob"]:
            cleaned_filename = "Item"
            
        fallback_prompt = f"""
You are an expert AI Assistant for a campus Lost & Found system.
The user has uploaded a photo of a lost/found item. Due to temporary camera outages, we only have the filename clue: "{cleaned_filename}".

Based on this clue:
1. Determine what the item is.
2. Select the single best matching category from this list:
   - Electronics
   - Wallets & Cards
   - Keys & ID Cards
   - Jewelry & Watches
   - Clothing & Accessories
   - Books & Documents
   - Others

Return a JSON object with the following fields:
- "title": A concise name for the item (e.g. "Water Bottle" or "Keys").
- "category": The exact category name from the list above.
- "description": A short placeholder description of the item (e.g. "Reusable water bottle reported lost/found. Please verify the color, capacity, and brand details manually.").

Do not include any explanation or markdown formatting outside the JSON object.
"""
        try:
            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": fallback_prompt}],
                response_format={"type": "json_object"},
                temperature=0.3,
                max_tokens=200
            )
            content = completion.choices[0].message.content.strip()
            data = json.loads(content)
            
            valid_categories = ["Electronics", "Wallets & Cards", "Keys & ID Cards", "Jewelry & Watches", "Clothing & Accessories", "Books & Documents", "Others"]
            category = data.get("category", "Others")
            if category not in valid_categories:
                category = "Others"
                
            return {
                "title": data.get("title", f"Reported {cleaned_filename}"),
                "category": category,
                "description": data.get("description", f"Please describe this {cleaned_filename} in detail.")
            }
        except Exception as ex:
            print(f"Fallback text model call failed: {ex}")
            return {
                "title": f"Reported {cleaned_filename}",
                "category": "Others",
                "description": f"Please provide details for this {cleaned_filename} manually."
            }

def evaluate_verification_answers_with_groq(found_desc: str, questions_text: str, user_answers: str) -> dict:
    """
    Uses Groq Llama to evaluate if the claimant's answers prove ownership of the found item.
    Returns {"verified": True/False, "explanation": "Reason..."}
    """
    client = get_groq_client()
    if not client:
        return {"verified": True, "explanation": "API offline fallback: Auto-verified."}

    import json
    
    prompt = f"""
You are the security referee for a campus Lost & Found system.
A claimant is trying to verify ownership of a found item.

Found Item Secure Description:
{found_desc}

Security Verification Questions Asked:
{questions_text}

Claimant's Provided Answers:
{user_answers}

Analyze the claimant's answers against the found item secure description.
- The claimant does not need to get 100% of every detail right, but they must demonstrate specific knowledge of unique traits (e.g. keychains, scratch locations, inner contents, wallpaper, brand markings) that only the true owner would know.
- If their answers match or logically align with the found item's description, set "verified" to true.
- Otherwise, set "verified" to false.

Return a JSON object with the following fields:
- "verified": boolean (true or false)
- "explanation": A concise, polite explanation of the decision (1-2 sentences), directly addressing the user (e.g. "The description of the keychain and scratch location matches our records. Ownership verified." or "The provided answers do not match the specific attributes of this item.").

Do not include any explanation or markdown formatting outside the JSON object.
"""
    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.1,
            max_tokens=250
        )
        content = completion.choices[0].message.content.strip()
        data = json.loads(content)
        return {
            "verified": bool(data.get("verified", False)),
            "explanation": data.get("explanation", "Verification check complete.")
        }
    except Exception as e:
        print(f"Groq verification evaluation failed: {e}")
        return {"verified": False, "explanation": "Verification check failed due to system error."}
