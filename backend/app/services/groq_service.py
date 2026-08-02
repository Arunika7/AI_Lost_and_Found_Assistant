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
