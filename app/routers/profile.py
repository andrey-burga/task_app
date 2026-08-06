from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.services.auth_service import service_get_current_user 
from app.schemas.user_profile import UserProfileCreate, UserProfileResponse,UserProfileUpdate
from app.services.profile_service import (
    service_save_profile,
    service_get_profile,
    service_get_profile_by_id,
    service_get_profiles,
    service_update_profile,         # <--- Debes implementarlo en tu service
    service_upsert_profile_by_id    # <--- Debes implementarlo en tu service
)

router = APIRouter(
    prefix="/profile",
    tags=["Profile"]
)

@router.post("/", response_model=UserProfileResponse)
def save_profile(
    profile_data: UserProfileCreate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_save_profile(db, profile_data, current_user)

@router.get("/", response_model=UserProfileResponse)
def get_my_profile(
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_get_profile(db, current_user)

@router.get("/all", response_model=List[UserProfileResponse])
def get_profiles(
    db: Session = Depends(get_db),
):
    return service_get_profiles(db)

@router.put("/", response_model=UserProfileResponse)
def update_my_profile(
    profile_data: UserProfileCreate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """Actualiza la información del perfil del usuario en sesión."""
    return service_update_profile(db, profile_data, current_user)

@router.patch("/{user_id}", response_model=UserProfileResponse)
def update_profile_by_id(
    user_id: int,
    profile_data: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """Crea o actualiza el perfil de un usuario específico según su ID."""
    return service_upsert_profile_by_id(db, user_id, profile_data)

@router.get("/{user_id}", response_model=UserProfileResponse)
def get_profile_by_id(
    user_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """Consulta el perfil de un usuario específico según su ID."""
    return service_get_profile_by_id(db, user_id)