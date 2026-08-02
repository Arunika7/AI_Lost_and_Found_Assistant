import os
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Lost & Found Assistant"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "ai-lost-and-found-super-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Database
    DATABASE_URL: str = f"sqlite:///{os.path.join(BASE_DIR, 'sql_app.db')}"

    # Storage paths
    UPLOAD_DIR: str = os.path.join(BASE_DIR, "uploads")
    FAISS_INDEX_DIR: str = os.path.join(BASE_DIR, "faiss_index")

    # SMTP Mailer Settings
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "noreply.lostfound.ai@gmail.com"
    SMTP_PASSWORD: str = ""
    EMAILS_FROM_EMAIL: str = "noreply.lostfound.ai@gmail.com"

    # Similarity Threshold
    CONFIDENCE_THRESHOLD: float = 0.65

    # Groq LLM API Key
    GROQ_API_KEY: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

# Ensure directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.FAISS_INDEX_DIR, exist_ok=True)
