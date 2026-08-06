from pydantic import BaseModel, Field
from typing import List, Dict, Optional

class FoodItemInput(BaseModel):
    food_id: int
    grams: float

class MealEntryCreate(BaseModel):
    meal_type: str  # Ejemplo: "Almuerzo"
    foods: List[FoodItemInput]

class MealEntryUpdate(BaseModel):
    grams: float = Field(..., gt=0, description="Nueva cantidad en gramos")

# --- ACTUALIZADO PARA DEVOLVER EL ALIMENTO CORRECTAMENTE ---
class MealEntryResponse(BaseModel):
    id: int
    grams: float
    # Le agregamos food_name porque tu backend lo envía y el frontend lo necesita
    food_name: Optional[str] = "Alimento"  
    # Lo hacemos opcional con un valor por defecto por si el ORM no lo arrastra en la lista
    meal_type: Optional[str] = None        
    calories: float
    protein: float
    carbs: float
    fats: float
    
    class Config:
        from_attributes = True

class UserGoalsResponse(BaseModel):
    # 'validation_alias' le permite a Pydantic buscar el nombre exacto de la base de datos
    calories: float = Field(..., validation_alias="calories_goal")
    protein: float = Field(..., validation_alias="protein_goal")
    carbs: float = Field(..., validation_alias="carbs_goal")
    fats: float = Field(..., validation_alias="fats_goal")

    class Config:
        from_attributes = True

class MealTypeSummary(BaseModel):
    total_macros: Dict[str, float]  
    foods_consumed: List[MealEntryResponse]

    class Config:
        from_attributes = True  

class MealsResponse(BaseModel):
    date: str
    day_total_macros: Dict[str, float]
    user_goals: Optional[UserGoalsResponse] = None 
    meals: Dict[str, MealTypeSummary]
    
    class Config:
        from_attributes = True