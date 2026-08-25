# GuideBot Wellness Companion Backend

A lightweight, dedicated backend API designed specifically for the GuideBot emotional-wellness companion feature in the MeHackDora project.

## Tech Stack
- **Python 3.12+**
- **FastAPI**
- **Google official GenAI SDK (`google-genai`)**
- **Gemini 2.5 Flash** (Model: `gemini-2.5-flash`)
- **SQLAlchemy**
- **SQLite**
- **Uvicorn**

---

## Folder Structure
```
guidedbot-backend/
├── app/
│   ├── __init__.py
│   ├── main.py        # FastAPI routes and middleware
│   ├── ai.py          # Gemini API interactions
│   ├── config.py      # App configurations
│   ├── database.py    # Database session setup
│   ├── models.py      # SQLAlchemy Models
│   └── schemas.py     # Pydantic Schemas
├── .env.example
├── .env               # Locally configured secrets
├── .gitignore
├── requirements.txt
├── Dockerfile
└── README.md
```

---

## Local Setup & Installation

1. **Create and Activate a Virtual Environment**:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate      # Windows
   source .venv/bin/activate   # macOS / Linux
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in the values:
   ```ini
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   DATABASE_URL=sqlite:///./guidedbot.db
   FRONTEND_ORIGINS=http://localhost:3000,http://localhost:5173,http://localhost:8081
   ```

4. **Run the Development Server**:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```

---

## Docker Deployment

You can build and run the backend inside a lightweight container:

```bash
docker build -t guidedbot-backend .
docker run -p 8000:8000 --env-file .env guidedbot-backend
```

---

## API Endpoints List

### Health Check
- `GET /` or `GET /health` -> returns `{"status": "healthy"}`

### Daily Affirmations
- `GET /daily_quote` -> Returns a deterministic daily affirmation based on the current date calendar value.

### Chat & Coping Exercises
- `POST /chat/invoke` -> Receives prompt and user uuid, loads the last 10 messages of conversation context, sends it to Gemini, saves the exchange, and returns the response message.
- `GET /chat/history/{user_uuid}` -> Returns full list of saved chat messages for that user.
- `DELETE /chat/history/{user_uuid}` -> Clears chat history.

### Mood Tracker
- `POST /mood/checkin` -> Log check-in entry for a user (`calm`, `happy`, `sad`, `anxious`, `angry`, `neutral`).
- `GET /mood/today/{user_uuid}` -> Fetch latest mood checked in today.

### Today's Intentions Checklist
- `GET /intentions/today/{user_uuid}` -> Get completed/total intentions counts and list of tasks. Automatically populates default 5 tasks if empty for today.
- `POST /intentions/toggle` -> Toggle completion status of an intention.

### Journal CRUD
- `GET /journal/{user_uuid}` -> Retrieve list of journal entries.
- `POST /journal` -> Create a new journal entry.
- `PUT /journal/{entry_id}` -> Update title/content of a journal entry.
- `DELETE /journal/{entry_id}` -> Delete a journal entry.

---

## API Documentation URLs

When running locally, FastAPI generates interactive documentations at:
- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)
