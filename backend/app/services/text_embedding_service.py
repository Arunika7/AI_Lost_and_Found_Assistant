import numpy as np
from sentence_transformers import SentenceTransformer

# Lazy loaded single instance of SentenceTransformer
_text_model = None

def get_text_model() -> SentenceTransformer:
    global _text_model
    if _text_model is None:
        # Load all-MiniLM-L6-v2 (384 dimensional embeddings)
        _text_model = SentenceTransformer('all-MiniLM-L6-v2')
    return _text_model

def generate_text_embedding(title: str, category: str, description: str, location: str) -> np.ndarray:
    """
    Combines text attributes into a contextual string and encodes it into a 
    384-dimensional L2-normalized vector embedding using SentenceTransformers.
    """
    model = get_text_model()
    text_content = f"Title: {title}. Category: {category}. Description: {description}. Location: {location}."
    
    # Generate 384-dim embedding
    embedding = model.encode(text_content, convert_to_numpy=True)
    
    # Normalize L2 vector for cosine similarity
    norm = np.linalg.norm(embedding)
    if norm > 0:
        embedding = embedding / norm
        
    return embedding.astype(np.float32)
