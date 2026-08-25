import datetime
from pydantic import BaseModel, Field
from typing import List, Optional

# Chat schemas
class ChatInvokeRequest(BaseModel):
    user_uuid: str
    prompt: str

class ChatInvokeResponse(BaseModel):
    user_uuid: str
    message: str
    created_at: datetime.datetime

class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Quote schemas
class QuoteResponse(BaseModel):
    quote: str

# Mood schemas
class MoodCheckinRequest(BaseModel):
    user_uuid: str
    mood: str = Field(..., description="Must be one of: calm, happy, sad, anxious, angry, neutral")
    note: Optional[str] = None

class MoodCheckinResponse(BaseModel):
    id: int
    user_uuid: str
    mood: str
    note: Optional[str]
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class MoodTodayResponse(BaseModel):
    date: str
    mood: Optional[str]
    note: Optional[str]
    checked_in: bool

# Intention schemas
class IntentionTask(BaseModel):
    id: int
    task_name: str
    completed: bool

    class Config:
        from_attributes = True

class IntentionsTodayResponse(BaseModel):
    date: str
    total: int
    completed: int
    tasks: List[IntentionTask]

class IntentionToggleRequest(BaseModel):
    user_uuid: str
    task_name: str
    completed: bool

class IntentionToggleResponse(BaseModel):
    user_uuid: str
    task_name: str
    completed: bool

# Journal schemas
class JournalCreateRequest(BaseModel):
    user_uuid: str
    title: str
    content: str

class JournalUpdateRequest(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None

class JournalEntryResponse(BaseModel):
    id: int
    user_uuid: str
    title: str
    content: str
    created_at: datetime.datetime
    updated_at: datetime.datetime

    class Config:
        from_attributes = True
