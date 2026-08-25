import os
from dotenv import load_dotenv

# Load environmental configurations
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./guidedbot.db")

origins_str = os.getenv("FRONTEND_ORIGINS", "http://localhost:3000,http://localhost:5173,http://localhost:8081,http://localhost:8080")
FRONTEND_ORIGINS = [o.strip() for o in origins_str.split(",") if o.strip()]
