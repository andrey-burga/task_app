from fastapi import APIRouter

from app.services.meal_service import (service_create_meal_entry,service_get_meal_entries,service_update_meal_entry,service_delete_meal_entry)
from app.services.auth_service import service_get_current_user
from app.database import get_db
from sqlalchemy.orm import Session
from app.schemas.meal import MealEntryCreate, MealEntryUpdate, MealsResponse, MealEntryResponse
from fastapi import APIRouter
from sqlalchemy.orm import Session
from datetime import date
from typing import Optional
from app.services.user_service import service_read_user
from fastapi import Query, Depends, HTTPException, status
router = APIRouter(
    prefix="/meals",
    tags=["Meals"]
)

@router.post("/")
def create_meal_entry(
    meal_data: MealEntryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_create_meal_entry(
        db,
        meal_data,
        current_user
    )

@router.get("/")
def get_meal_entries(
    date: Optional[date] = Query(None, description="Fecha a consultar en formato YYYY-MM-DD"),
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_get_meal_entries(
        db,
        current_user,
        target_date=date
    )

@router.put("/{entry_id}/")
def update_meal_entry(
    entry_id: int,
    meal_data: MealEntryUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_update_meal_entry(
        db=db,
        entry_id=entry_id,
        meal_data=meal_data,
        current_user=current_user
    )

@router.delete("/{entry_id}/")
def delete_meal_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_delete_meal_entry(
        db=db,
        entry_id=entry_id,
        current_user=current_user
    )



@router.get("/user-meals", response_model=MealsResponse)
def get_user_meals_for_admin(
    user_id: int,
    target_date: Optional[date] = Query(None, alias="date"), # Usamos alias para que en la URL siga siendo ?date=YYYY-MM-DD
    db: Session = Depends(get_db),
):
    # 1. Buscamos al usuario objetivo
    target_user = service_read_user(db, user_id) 
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Usuario con ID {user_id} no encontrado"
        )
    
    # 2. Retornamos la estructura completa del día usando el servicio modificado
    return service_get_meal_entries(db, target_user, target_date=target_date)