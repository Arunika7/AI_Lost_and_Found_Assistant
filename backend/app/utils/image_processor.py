import os
import uuid
import cv2
import numpy as np
from PIL import Image
from fastapi import UploadFile
from app.core.config import settings

def process_and_save_image(file: UploadFile) -> str:
    """
    Reads an uploaded file using Pillow & OpenCV, resizes/standardizes it,
    saves to local UPLOAD_DIR, and returns the relative file URL path.
    """
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # Generate unique filename
    file_ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    unique_filename = f"{uuid.uuid4().hex}.{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

    # Read image contents
    contents = file.file.read()
    
    # Preprocess with Pillow to validate & orient correctly
    image = Image.open(cv2.io.BytesIO(contents) if hasattr(cv2, 'io') else io_bytes(contents))
    image = image.convert("RGB")
    
    # Resize max dimension to 1024px maintaining aspect ratio
    image.thumbnail((1024, 1024))
    
    # Save processed image to disk
    image.save(file_path, format="JPEG", quality=85)
    
    return f"/uploads/{unique_filename}"

def io_bytes(b_data: bytes):
    import io
    return io.BytesIO(b_data)

def load_image_cv2(file_path: str):
    """Utility to load an image via OpenCV for computer vision tasks."""
    full_path = file_path.lstrip("/")
    if os.path.exists(full_path):
        return cv2.imread(full_path)
    return None
