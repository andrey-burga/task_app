from pydantic import BaseModel
from app.schemas.user import UserResponse
from typing import Optional

class UserProfileCreate(BaseModel):
    age: int
    weight: float = 1
    height: float = 1 
    sex: str
    activity_level: str
    goal: str
    
class UserProfileUpdate(BaseModel):
    age: Optional[int] = None
    weight: Optional[float] = None
    height: Optional[float] = None 
    sex: Optional[str] = None
    activity_level: Optional[str] = None
    goal: Optional[str] = None

class UserProfileResponse(BaseModel):
    id: int
    age: int
    weight: float
    height: float
    sex: str
    activity_level: str
    goal: str
    calories_goal: int
    protein_goal: int
    carbs_goal: int
    fats_goal: int
    user_id: int
    
    # Anidamos el UserResponse que ya tenías creado para incluir username y avatar_url
    user: UserResponse 

    class Config:
        from_attributes = True