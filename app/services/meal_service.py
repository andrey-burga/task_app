from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.food import Food # Asegúrate de importar tu modelo Food
from app.models.meal import MealEntry
from datetime import datetime, timezone, date  # <-- Añadido 'date'
from typing import Optional  # <-- Añadido 'Optional'
from app.schemas.meal import MealEntryUpdate
from app.models.user_profile import UserProfile


from app.repositories.meal_repository import (
    repository_get_meal_entries_by_date,
    repository_create_meal_entry,
    repository_create_multiple_meal_entries,
    repository_delete_meal_entry,
    repository_update_meal_entry,
    repository_get_meal_entry_by_id,
    repository_get_food_by_id
)


def calculate_macros(food, grams: float):
    factor = grams / 100
    return {
        "calories": round(food.calories_per_100g * factor, 2),
        "protein": round(food.protein_per_100g * factor, 2),
        "carbs": round(food.carbs_per_100g * factor, 2),
        "fats": round(food.fats_per_100g * factor, 2)
    }

def service_create_meal_entry(db: Session, meal_data, current_user):
    entries_to_create = []
    foods_metadata = [] # Guardamos temporalmente el nombre del alimento y sus macros calculados
    total_meal_macros = {"calories": 0.0, "protein": 0.0, "carbs": 0.0, "fats": 0.0}

    # Lógica de Negocio: Validar y Calcular
    for item in meal_data.foods:
        food = db.query(Food).filter(Food.id == item.food_id).first()
        if not food:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail=f"El alimento con ID {item.food_id} no existe"
            )

        # Calculamos macros para este alimento
        macros = calculate_macros(food, item.grams)
        
        # Sumamos al total de la comida completa
        for key in total_meal_macros:
            total_meal_macros[key] = round(total_meal_macros[key] + macros[key], 2)

        # Guardamos la metadata para armar la respuesta luego
        foods_metadata.append({
            "food_name": food.name,
            "grams": item.grams,
            "macros": macros
        })

        # Creamos la instancia del modelo (en memoria, no toca la BD aún)
        meal_entry = MealEntry(
            food_id=item.food_id,
            grams=item.grams,
            meal_type=meal_data.meal_type,
            user_id=current_user.id
        )
        entries_to_create.append(meal_entry)

    # Delegamos la persistencia al Repositorio
    created_entries = repository_create_multiple_meal_entries(db, entries_to_create)

    # Construimos la respuesta final combinando los IDs de la BD y la metadata
    response_foods = []
    for i, entry in enumerate(created_entries):
        meta = foods_metadata[i]
        response_foods.append({
            "id": entry.id,
            "food": meta["food_name"],
            "grams": meta["grams"],
            **meta["macros"]
        })

    return {
        "meal_type": meal_data.meal_type,
        "total_macros": total_meal_macros,
        "foods_consumed": response_foods
    }


from datetime import date, datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session
# Asegúrate de importar tu modelo de SQLAlchemy
# from app.models import UserProfile 

def service_get_meal_entries(db: Session, current_user, target_date: Optional[date] = None):
    # 1. Convertir 'date' a 'datetime' para el repositorio
    target_datetime = None
    if target_date:
        target_datetime = datetime.combine(target_date, datetime.min.time(), tzinfo=timezone.utc)
    
    # 2. DESEMPAQUETAR AQUÍ la lista de comidas y el perfil de usuario
    # (Asumiendo que modificaste repository_get_meal_entries_by_date para devolver ambos)
    meal_entries, user_profile = repository_get_meal_entries_by_date(db, current_user.id, target_datetime)
    
    # Si NO modificaste el repositorio y decidiste buscar el perfil directamente en el servicio:
    # meal_entries = repository_get_meal_entries_by_date(db, current_user.id, target_datetime)
    # user_profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    # 3. Estructura base para agrupar por tipo de comida y llevar los gran totales del día
    grouped_data = {
        "date": str(target_date if target_date else date.today()),
        "day_total_macros": {"calories": 0.0, "protein": 0.0, "carbs": 0.0, "fats": 0.0},
        "user_goals": user_profile,  # <--- Asignamos las metas encontradas
        "meals": {}
    }
    
    # 4. Procesar y agrupar (Ahora 'meal_entries' vuelve a ser una lista pura de SQLAlchemy, no fallará)
    for entry in meal_entries:
        food = entry.food
        if not food:
            continue
            
        macros = calculate_macros(food, entry.grams)
        
        if entry.meal_type not in grouped_data["meals"]:
            grouped_data["meals"][entry.meal_type] = {
                "total_macros": {"calories": 0.0, "protein": 0.0, "carbs": 0.0, "fats": 0.0},
                "foods_consumed": []
            }
            
        for key in macros:
            grouped_data["meals"][entry.meal_type]["total_macros"][key] = round(
                grouped_data["meals"][entry.meal_type]["total_macros"][key] + macros[key], 2
            )
            grouped_data["day_total_macros"][key] = round(
                grouped_data["day_total_macros"][key] + macros[key], 2
            )
            
        grouped_data["meals"][entry.meal_type]["foods_consumed"].append({
            "id": entry.id,
            "grams": entry.grams,
            "created_at": entry.created_at,
            "food_name": food.name,
            **macros
        })
        
    return grouped_data

def service_update_meal_entry(db: Session, entry_id: int, meal_data: MealEntryUpdate, current_user):
    # 1. Recuperamos el registro mediante el repositorio
    db_entry = repository_get_meal_entry_by_id(db, entry_id)
    
    if not db_entry:
        raise HTTPException(status_code=404, detail="Registro de comida no encontrado")
        
    # 2. Validación de regla de negocio (Seguridad: El dueño debe ser el mismo)
    if db_entry.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="No tienes permiso para modificar este registro")

    # 3. Recuperamos el alimento base para obtener las propiedades por cada 100g
    food_base = repository_get_food_by_id(db, db_entry.food_id)
    if not food_base:
        raise HTTPException(status_code=404, detail="El alimento base de este registro ya no existe")

    # 4. Lógica de negocio: Recalcular macros proporcionalmente a los gramos consumidos
    factor = meal_data.grams / 100.0
    
    db_entry.grams = meal_data.grams
    db_entry.calories = food_base.calories_per_100g * factor
    db_entry.protein = food_base.protein_per_100g * factor
    db_entry.carbs = food_base.carbs_per_100g * factor
    db_entry.fats = food_base.fats_per_100g * factor

    # 5. Persistencia mediante el repositorio
    return repository_update_meal_entry(db, db_entry)


def service_delete_meal_entry(db: Session, entry_id: int, current_user):
    # 1. Recuperamos el registro mediante el repositorio
    db_entry = repository_get_meal_entry_by_id(db, entry_id)
    
    if not db_entry:
        raise HTTPException(status_code=404, detail="Registro de comida no encontrado")
        
    # 2. Validación de seguridad
    if db_entry.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="No tienes permiso para eliminar este registro")

    # 3. Solicitamos la remoción al repositorio
    repository_delete_meal_entry(db, db_entry)
    
    return {"message": "Registro eliminado exitosamente"}