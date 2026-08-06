from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TaskCreate(BaseModel):

    title: str
    description: str

class TaskUpdate(BaseModel):

    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None


class TaskResponse(BaseModel):

    id: int
    title: str
    description: str
    completed: bool | None = None  # <-- Ahora acepta True, False o None
    created_at: datetime | None = None
    completed_at: datetime | None = None
    user_id: int

    model_config = {
        "from_attributes": True
    }