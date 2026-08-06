from app.repositories.profile_repository import (
    repository_create_profile,
    repository_get_profile_by_user_id,
    repository_update_profile,
    repository_get_profiles
)
from app.services.nutrition_calculator import generate_goals
from app.schemas.user_profile import UserProfileCreate
from fastapi import HTTPException

def service_save_profile(db, profile_data: UserProfileCreate, current_user):
    """Guarda el perfil del usuario actual (Crea si no existe, actualiza si ya existe)."""
    profile = repository_get_profile_by_user_id(db, current_user.id)
    
    profile_dict = profile_data.model_dump() 
    goals = generate_goals(profile_dict)
    
    profile_dict["calories_goal"] = goals["calories_goal"]
    profile_dict["protein_goal"] = goals["protein_goal"]
    profile_dict["carbs_goal"] = goals["carbs_goal"]
    profile_dict["fats_goal"] = goals["fats_goal"]
    
    if profile:
        return repository_update_profile(db, profile, profile_dict)

    return repository_create_profile(db, profile_dict, current_user.id)

def service_patch_profile_by_id(db, user_id: int, profile_update_data):
    """Actualiza parcialmente (PATCH) o crea el perfil de un usuario específico según su user_id."""
    
    # 1. Buscar el perfil actual en la base de datos
    existing_profile = repository_get_profile_by_user_id(db, user_id)
    
    # 2. Si no existe, puedes decidir crearlo o lanzar un 404. 
    # (Si es un PATCH puro, lo ideal es lanzar 404 si no existe, o usar los datos por defecto si quieres que actúe como upsert).
    if not existing_profile:
        raise HTTPException(
            status_code=404, 
            detail=f"Profile for user ID {user_id} not found to patch"
        )
    
    # 3. Convertir los datos de actualización a diccionario ignorando los valores que no se enviaron (None o unset)
    # Usamos model_dump(exclude_unset=True) si usas Pydantic v2
    update_data_dict = profile_update_data.model_dump(exclude_unset=True)
    
    # 4. Combinar: mantener los valores viejos de la BD si no vienen en el PATCH
    complete_profile_data = {
        "age": update_data_dict.get("age", existing_profile.age),
        "weight": update_data_dict.get("weight", existing_profile.weight),
        "height": update_data_dict.get("height", existing_profile.height),
        "sex": update_data_dict.get("sex", existing_profile.sex),
        "activity_level": update_data_dict.get("activity_level", existing_profile.activity_level),
        "goal": update_data_dict.get("goal", existing_profile.goal),
    }
    
    # 5. Generar las nuevas metas nutricionales basadas en el perfil completo actualizado
    goals = generate_goals(complete_profile_data)
    
    complete_profile_data["calories_goal"] = goals["calories_goal"]
    complete_profile_data["protein_goal"] = goals["protein_goal"]
    complete_profile_data["carbs_goal"] = goals["carbs_goal"]
    complete_profile_data["fats_goal"] = goals["fats_goal"]
    
    # 6. Guardar los cambios en la base de datos usando tu repositorio existente
    return repository_update_profile(db, existing_profile, complete_profile_data)

def service_get_profile(db, current_user):
    """Obtiene el perfil del usuario actual (lanza 404 si no existe)."""
    profile = repository_get_profile_by_user_id(db, current_user.id)
    
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    return profile


def service_get_profiles(db):
    """Obtiene todos los perfiles registrados."""
    return repository_get_profiles(db)


def service_update_profile(db, profile_data: UserProfileCreate, current_user):
    """Actualiza explícitamente el perfil del usuario autenticado."""
    profile = repository_get_profile_by_user_id(db, current_user.id)
    
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found to update")
        
    profile_dict = profile_data.model_dump()
    goals = generate_goals(profile_dict)
    
    profile_dict["calories_goal"] = goals["calories_goal"]
    profile_dict["protein_goal"] = goals["protein_goal"]
    profile_dict["carbs_goal"] = goals["carbs_goal"]
    profile_dict["fats_goal"] = goals["fats_goal"]
    
    return repository_update_profile(db, profile, profile_dict)


def service_upsert_profile_by_id(db, user_id: int, profile_data):
    """Actualiza parcialmente (PATCH) o crea el perfil de un usuario específico."""
    
    # 1. Buscar el perfil actual en la base de datos
    existing_profile = repository_get_profile_by_user_id(db, user_id)
    
    # 2. Si no existe, puedes crearlo directamente (o lanzar error si prefieres)
    if not existing_profile:
        profile_dict = profile_data.model_dump()
        goals = generate_goals(profile_dict)
        profile_dict.update(goals)
        return repository_create_profile(db, profile_dict, user_id)
    
    # 3. Convertir los datos entrantes ignorando los campos que no se enviaron (None o no incluidos)
    update_data_dict = profile_data.model_dump(exclude_unset=True)
    
    # 4. Combinar: si un campo no vino en el PATCH, mantenemos el valor que ya estaba en la BD
    complete_profile_data = {
        "age": update_data_dict.get("age", existing_profile.age),
        "weight": update_data_dict.get("weight", existing_profile.weight),
        "height": update_data_dict.get("height", existing_profile.height),
        "sex": update_data_dict.get("sex", existing_profile.sex),
        "activity_level": update_data_dict.get("activity_level", existing_profile.activity_level),
        "goal": update_data_dict.get("goal", existing_profile.goal),
    }
    
    # 5. Generar las metas con el perfil completo y seguro (ningún campo crítico será None)
    goals = generate_goals(complete_profile_data)
    
    complete_profile_data["calories_goal"] = goals["calories_goal"]
    complete_profile_data["protein_goal"] = goals["protein_goal"]
    complete_profile_data["carbs_goal"] = goals["carbs_goal"]
    complete_profile_data["fats_goal"] = goals["fats_goal"]
    
    # 6. Actualizar en la base de datos
    return repository_update_profile(db, existing_profile, complete_profile_data)

def service_get_profile_by_id(db, user_id: int):
    """Obtiene el perfil de un usuario específico según su ID (lanza 404 si no existe)."""
    profile = repository_get_profile_by_user_id(db, user_id)
    
    if not profile:
        raise HTTPException(status_code=404, detail=f"Profile for user ID {user_id} not found")
        
    return profile