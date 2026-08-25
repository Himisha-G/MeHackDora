import datetime
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from app.config import FRONTEND_ORIGINS
from app.database import get_db, engine, Base
import app.models as models
import app.schemas as schemas
from app.ai import generate_guidebot_response

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="GuideBot Wellness Backend",
    description="A dedicated backend API specifically for the GuideBot emotional-wellness companion feature.",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Deterministic daily quote selection list
AFFIRMATIONS = [
    "Small steps still count as progress. 🌸",
    "Deep breaths are my anchor in the storm. 🌿",
    "I am allowed to take things one step at a time. ✨",
    "My feelings are valid, and I am doing the best I can. 💖",
    "I choose to be kind to myself today. 🌈",
    "I am strong, capable, and worthy of peace. 🌸",
    "I can let go of what I cannot control. 🌿",
    "My speed doesn't matter, forward is forward. 🌟",
    "I am growing and learning every single day. ✨",
    "Peace begins with a single deep breath. 💨",
    "I handle everything that comes my way with grace. 🌸"
]

DEFAULT_INTENTIONS = [
    "Breathe",
    "Drink Water",
    "Take a Break",
    "Be Kind to Myself",
    "Journal"
]

# Helper to get start and end of today
def get_today_range():
    today = datetime.date.today()
    start_of_day = datetime.datetime.combine(today, datetime.time.min)
    end_of_day = datetime.datetime.combine(today, datetime.time.max)
    return today, start_of_day, end_of_day

@app.get("/", tags=["Health"])
@app.get("/health", tags=["Health"])
def health_check():
    """Returns the API health status."""
    return {"status": "healthy"}

@app.get("/daily_quote", response_model=schemas.QuoteResponse, tags=["Affirmations"])
def get_daily_quote():
    """Returns a deterministic daily quote based on the current date."""
    today_ordinal = datetime.date.today().toordinal()
    quote = AFFIRMATIONS[today_ordinal % len(AFFIRMATIONS)]
    return {"quote": quote}

# --- Chat endpoints ---

@app.post("/chat/invoke", response_model=schemas.ChatInvokeResponse, tags=["Chat"])
def invoke_chat(request: schemas.ChatInvokeRequest, db: Session = Depends(get_db)):
    """
    Invokes the GuideBot wellness assistant.
    Loads recent conversation history (~10 messages) for the user, sends context to Gemini,
    saves both user prompt and assistant response to SQLite, and returns the response.
    """
    # 1. Fetch recent history (last 10 messages)
    history = (
        db.query(models.ChatMessage)
        .filter(models.ChatMessage.user_uuid == request.user_uuid)
        .order_by(models.ChatMessage.created_at.asc())
        .limit(10)
        .all()
    )

    # 2. Call Gemini API helper — let real errors surface
    try:
        response_text = generate_guidebot_response(history, request.prompt)
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail={
                "error_type": type(e).__name__,
                "error_message": str(e),
                "hint": "Check server logs for the full Gemini API traceback."
            }
        )

    # 3. Store User message
    user_msg = models.ChatMessage(
        user_uuid=request.user_uuid,
        role="user",
        content=request.prompt
    )
    db.add(user_msg)

    # 4. Store Assistant response
    assistant_msg = models.ChatMessage(
        user_uuid=request.user_uuid,
        role="assistant",
        content=response_text
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "user_uuid": request.user_uuid,
        "message": response_text,
        "created_at": assistant_msg.created_at
    }

@app.get("/chat/history/{user_uuid}", response_model=List[schemas.ChatMessageResponse], tags=["Chat"])
def get_chat_history(user_uuid: str, db: Session = Depends(get_db)):
    """Retrieves all chat messages for a specific anonymous user UUID."""
    messages = (
        db.query(models.ChatMessage)
        .filter(models.ChatMessage.user_uuid == user_uuid)
        .order_by(models.ChatMessage.created_at.asc())
        .all()
    )
    return messages

@app.delete("/chat/history/{user_uuid}", status_code=status.HTTP_204_NO_CONTENT, tags=["Chat"])
def clear_chat_history(user_uuid: str, db: Session = Depends(get_db)):
    """Deletes all chat messages for a specific anonymous user UUID."""
    db.query(models.ChatMessage).filter(models.ChatMessage.user_uuid == user_uuid).delete()
    db.commit()
    return None

# --- Mood endpoints ---

@app.post("/mood/checkin", response_model=schemas.MoodCheckinResponse, tags=["Mood Tracker"])
def checkin_mood(request: schemas.MoodCheckinRequest, db: Session = Depends(get_db)):
    """Stores a mood check-in for the anonymous user."""
    allowed_moods = ["calm", "happy", "sad", "anxious", "angry", "neutral"]
    if request.mood.lower() not in allowed_moods:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid mood value. Supported: {', '.join(allowed_moods)}"
        )
    
    new_entry = models.MoodEntry(
        user_uuid=request.user_uuid,
        mood=request.mood.lower(),
        note=request.note
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

@app.get("/mood/today/{user_uuid}", response_model=schemas.MoodTodayResponse, tags=["Mood Tracker"])
def get_today_mood(user_uuid: str, db: Session = Depends(get_db)):
    """Returns the latest mood checked in by the user today."""
    today, start_of_day, end_of_day = get_today_range()
    
    latest_entry = (
        db.query(models.MoodEntry)
        .filter(
            models.MoodEntry.user_uuid == user_uuid,
            models.MoodEntry.created_at >= start_of_day,
            models.MoodEntry.created_at <= end_of_day
        )
        .order_by(models.MoodEntry.created_at.desc())
        .first()
    )
    
    if latest_entry:
        return {
            "date": str(today),
            "mood": latest_entry.mood,
            "note": latest_entry.note,
            "checked_in": True
        }
    else:
        return {
            "date": str(today),
            "mood": None,
            "note": None,
            "checked_in": False
        }

# --- Intentions endpoints ---

@app.get("/intentions/today/{user_uuid}", response_model=schemas.IntentionsTodayResponse, tags=["Intentions"])
def get_today_intentions(user_uuid: str, db: Session = Depends(get_db)):
    """
    Returns the user's checklist of intentions for today.
    If no intentions exist for today, it populates the default 5 items with completed=False.
    """
    today, _, _ = get_today_range()
    
    # Query for existing entries for today
    tasks = (
        db.query(models.Intention)
        .filter(
            models.Intention.user_uuid == user_uuid,
            models.Intention.task_date == today
        )
        .all()
    )
    
    # If not found, populate default tasks
    if not tasks:
        for tname in DEFAULT_INTENTIONS:
            default_task = models.Intention(
                user_uuid=user_uuid,
                task_name=tname,
                task_date=today,
                completed=False
            )
            db.add(default_task)
        db.commit()
        
        # Query again
        tasks = (
            db.query(models.Intention)
            .filter(
                models.Intention.user_uuid == user_uuid,
                models.Intention.task_date == today
            )
            .all()
        )
        
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.completed)
    
    return {
        "date": str(today),
        "total": total_tasks,
        "completed": completed_tasks,
        "tasks": tasks
    }

@app.post("/intentions/toggle", response_model=schemas.IntentionToggleResponse, tags=["Intentions"])
def toggle_intention(request: schemas.IntentionToggleRequest, db: Session = Depends(get_db)):
    """Toggles the completed status of a specific intention task for today."""
    today, _, _ = get_today_range()
    
    task = (
        db.query(models.Intention)
        .filter(
            models.Intention.user_uuid == request.user_uuid,
            models.Intention.task_name == request.task_name,
            models.Intention.task_date == today
        )
        .first()
    )
    
    if not task:
        # If task does not exist (e.g. they requested to toggle a non-default task), create it on the fly
        task = models.Intention(
            user_uuid=request.user_uuid,
            task_name=request.task_name,
            task_date=today,
            completed=request.completed
        )
        db.add(task)
    else:
        task.completed = request.completed
        
    db.commit()
    return {
        "user_uuid": request.user_uuid,
        "task_name": request.task_name,
        "completed": task.completed
    }

# --- Journal CRUD endpoints ---

@app.get("/journal/{user_uuid}", response_model=List[schemas.JournalEntryResponse], tags=["Journal"])
def list_journal_entries(user_uuid: str, db: Session = Depends(get_db)):
    """Lists all journal entries for a specific user UUID."""
    entries = (
        db.query(models.JournalEntry)
        .filter(models.JournalEntry.user_uuid == user_uuid)
        .order_by(models.JournalEntry.created_at.desc())
        .all()
    )
    return entries

@app.post("/journal", response_model=schemas.JournalEntryResponse, status_code=status.HTTP_201_CREATED, tags=["Journal"])
def create_journal_entry(request: schemas.JournalCreateRequest, db: Session = Depends(get_db)):
    """Creates a new journal entry."""
    new_entry = models.JournalEntry(
        user_uuid=request.user_uuid,
        title=request.title,
        content=request.content
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

@app.put("/journal/{entry_id}", response_model=schemas.JournalEntryResponse, tags=["Journal"])
def update_journal_entry(entry_id: int, request: schemas.JournalUpdateRequest, db: Session = Depends(get_db)):
    """Updates an existing journal entry title or content by ID."""
    entry = db.query(models.JournalEntry).filter(models.JournalEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    if request.title is not None:
        entry.title = request.title
    if request.content is not None:
        entry.content = request.content
        
    db.commit()
    db.refresh(entry)
    return entry

@app.delete("/journal/{entry_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Journal"])
def delete_journal_entry(entry_id: int, db: Session = Depends(get_db)):
    """Deletes a journal entry by ID."""
    entry = db.query(models.JournalEntry).filter(models.JournalEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    db.delete(entry)
    db.commit()
    return None
