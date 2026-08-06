from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.user import RegisterUser,UserResponse
 
from app.services.auth_service import service_register_user

from app.services.auth_service import service_login

from app.services.auth_service import service_get_current_user, service_create_access_token

from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from fastapi import HTTPException, status
from jose import jwt, JWTError
from app.core.config import SECRET_KEY, ALGORITHM
from fastapi.responses import JSONResponse # <-- Asegúrate de importar esto
from app.services.user_service import service_read_user

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)



@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user: RegisterUser, db: Session = Depends(get_db)):
    
    
    return service_register_user(db, user)


@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    tokens = service_login(
        db,
        form_data.username,
        form_data.password
    )
    
    # 2. Forzamos a FastAPI a retornar el JSON crudo sin alterarlo
    return JSONResponse(content={
        "access_token": tokens["access_token"],
        "refresh_token": tokens["refresh_token"],
        "token_type": "bearer"
    })



class TokenRefreshRequest(BaseModel):
    refresh_token: str

@router.post("/refresh")
def refresh_token(payload: TokenRefreshRequest):
    try:
        # Decodificamos el token de refresco recibido
        decoded = jwt.decode(payload.refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Validamos que el tipo sea estrictamente 'refresh'
        if decoded.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Token no válido para esta operación")
            
        user_id = decoded.get("sub")
        
        # Generamos un access token nuevo
        new_access_token = service_create_access_token({"sub": user_id})
        
        return {
            "access_token": new_access_token,
            "token_type": "bearer"
        }
    except JWTError:
        raise HTTPException(status_code=401, detail="Refresh token inválido o expirado. Inicie sesión de nuevo.")


@router.get(
    "/me",
    response_model=UserResponse
)
def me(
    current_user=Depends(
        service_get_current_user
    )
):
    return current_user