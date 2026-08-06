from datetime import datetime, timedelta
from app.models.user import User
from app.repositories.user_repository import repository_get_user_by_id
from app.database import get_db
import bcrypt

from app.core.config import (ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, SECRET_KEY)
from jose import jwt, JWTError
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

# Configuración del tiempo de vida del Refresh Token (7 días)
REFRESH_TOKEN_EXPIRE_DAYS = 7

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="auth/login"
)

def service_login(
    db,
    email: str,
    password: str
):
    user = repository_get_user_by_email(db, email)

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Credenciales inválidas"
        )

    if not service_verify_password(password, user.password):
        raise HTTPException(
            status_code=401,
            detail="Credenciales inválidas"
        )

    # Generamos ambos tokens con el ID del usuario
    access_token = service_create_access_token({"sub": str(user.id)})
    refresh_token = service_create_refresh_token({"sub": str(user.id)})

    # Retornamos ambos tokens al frontend
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

def service_register_user(
    db,
    user_data
):
    user = User(
        username=user_data.username,
        email=user_data.email,
        password=service_hash_password(user_data.password)
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def service_hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def service_verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

# Modificado para marcar explícitamente el tipo 'access'
def service_create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({
        "exp": expire,
        "type": "access" # Identificador de tipo
    })
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# NUEVA FUNCIÓN: Genera el token de refresco de larga duración
def service_create_refresh_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({
        "exp": expire,
        "type": "refresh" # Identificador de tipo para evitar que usen este token en endpoints normales
    })
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def repository_get_user_by_email(
    db,
    email
):
    return (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

def service_get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        token_type = payload.get("type")

        # Seguridad extra: Validamos que no intenten usar un refresh_token para consumir endpoints normales
        if token_type != "access" or user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Token inválido o tipo incorrecto"
            )

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Token inválido"
        )

    user = repository_get_user_by_id(db, int(user_id))
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Usuario no encontrado"
        )
    return user