from app.models.food import Food
from app.models.meal import MealEntry
from datetime import datetime, time, timezone
from sqlalchemy.orm import Session
from typing import List
from app.models.user_profile import UserProfile

def repository_get_food_by_id(
    db,
    food_id
):
    return (
        db.query(Food)
        .filter(
            Food.id == food_id
        )
        .first()
    )

def repository_create_multiple_meal_entries(db: Session, entries: List[MealEntry]) -> List[MealEntry]:
    """
    Recibe una lista de objetos MealEntry, los agrega a la sesión
    y confirma la transacción en la base de datos (PostgreSQL).
    """
    # 1. Agregamos todos los registros a la tanda (batch)
    db.add_all(entries)
    
    # 2. Hacemos un único commit para guardar los 4 alimentos juntos
    db.commit()
    
    # 3. Refrescamos cada uno para que tengan el ID generado por la BD
    for entry in entries:
        db.refresh(entry)
        
    return entries

def repository_create_meal_entry(
    db,
    food_id,
    grams,
    meal_type,
    user_id
):
    meal_entry = MealEntry(
        food_id=food_id,
        grams=grams,
        meal_type=meal_type,
        user_id=user_id
    )

    db.add(meal_entry)

    db.commit()

    db.refresh(meal_entry)

    return meal_entry

def repository_get_meal_entries(
    db,
    user_id
):
    return (
        db.query(MealEntry)
        .filter(
            MealEntry.user_id == user_id
        )
        .all()
    )



def repository_get_meal_entries_by_date(db, user_id, target_date: datetime = None):
    if target_date is None:
        target_date = datetime.now(timezone.utc)
        
    start_of_day = datetime.combine(target_date.date(), time.min)
    end_of_day = datetime.combine(target_date.date(), time.max)
    
    # 1. Traemos las comidas
    meals = (
        db.query(MealEntry)
        .filter(
            MealEntry.user_id == user_id,
            MealEntry.created_at >= start_of_day,
            MealEntry.created_at <= end_of_day
        )
        .all()
    )
    
    # 2. Traemos el perfil que contiene las metas
    user_profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    
    return meals, user_profile

def repository_get_meal_entry_by_id(db: Session, entry_id: int) -> MealEntry | None:
    """Obtiene un registro de comida por su ID."""
    return db.query(MealEntry).filter(MealEntry.id == entry_id).first()


def repository_update_meal_entry(db: Session, db_entry: MealEntry) -> MealEntry:
    """
    Confirma los cambios realizados en el objeto MealEntry 
    (los macros recalculados) en la base de datos.
    """
    db.commit()
    db.refresh(db_entry)
    return db_entry


def repository_delete_meal_entry(db: Session, db_entry: MealEntry) -> None:
    """Elimina el registro físico de la base de datos."""
    db.delete(db_entry)
    db.commit()