import os
import torch
import open_clip
import numpy as np
from PIL import Image

_clip_model = None
_clip_preprocess = None

def get_clip_model():
    global _clip_model, _clip_preprocess
    if _clip_model is None:
        # Load OpenCLIP ViT-B-32 trained on laion2b
        _clip_model, _, _clip_preprocess = open_clip.create_model_and_transforms(
            'ViT-B-32', pretrained='laion2b_s34b_b79k'
        )
        _clip_model.eval()
    return _clip_model, _clip_preprocess

def generate_image_embedding(image_path: str) -> np.ndarray | None:
    """
    Extracts deep visual vector embedding (512-dim) using OpenCLIP.
    Normalizes the vector to unit length for cosine similarity calculations.
    """
    if not image_path:
        return None
        
    full_path = image_path.lstrip("/")
    if not os.path.exists(full_path):
        return None

    try:
        model, preprocess = get_clip_model()
        image = Image.open(full_path).convert("RGB")
        image_input = preprocess(image).unsqueeze(0)

        with torch.no_grad():
            image_features = model.encode_image(image_input)
            image_features /= image_features.norm(dim=-1, keepdim=True)
            
        embedding = image_features.cpu().numpy().flatten()
        return embedding.astype(np.float32)
    except Exception as e:
        print(f"Error generating image embedding for {image_path}: {e}")
        return None
