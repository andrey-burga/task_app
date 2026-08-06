from fastapi import APIRouter


from app.database import get_db
from fastapi import Depends
from sqlalchemy.orm import Session
from app.schemas.food import FoodCreate
from app.services.food_service import (service_create_food,service_search_foods,service_get_foods)


router = APIRouter(
    prefix="/foods",
    tags=["Foods"]
)

@router.post("/")
def create_food(
    food: FoodCreate,
    db: Session = Depends(get_db)
):
    return service_create_food(
        db,
        food
    )

@router.get("/")
def get_foods(
    db: Session = Depends(get_db)
):
    return service_get_foods(db)

@router.get("/search")
def search_foods(
    query: str,
    db: Session = Depends(get_db)
):
    return service_search_foods(
        db,
        query
    )