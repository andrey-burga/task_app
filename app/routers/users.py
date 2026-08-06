from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.schemas.user import UserCreate,UserUpdate,UserStatusUpdate
from app.database import get_db
from app.services.user_service import (
    service_create_new_user, service_read_user, service_read_users,service_update_user,service_update_user_status
)

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

@router.post("/")
def create_new_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    return service_create_new_user(db, user)

@router.get("/")
def read_users(
    db: Session = Depends(get_db)
):
    return service_read_users(db)

@router.get("/{user_id}")
def read_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    return service_read_user(db, user_id)


@router.patch("/{user_id}")
def update_user(
    user_id: int,
    user_data: UserUpdate,
    db: Session = Depends(get_db)
):
    try:
        updated_user = service_update_user(db, user_id, user_data)
        if not updated_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Usuario no encontrado"
            )
        return updated_user
    except ValueError as e:
        # Aquí atrapas el ValueError que lanzamos en el repositorio/servicio 
        # cuando el email o username ya existen
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail=str(e)
        )
    
@router.patch("/{user_id}/status")
def update_user_status(
    user_id: int,
    status_data: UserStatusUpdate,
    db: Session = Depends(get_db)
):
    user = service_update_user_status(
        db,
        user_id,
        status_data.status
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )

    return {
        "message": "Estado actualizado correctamente",
        "user": user
    }