from pydantic import BaseModel, EmailStr
from typing import Optional
from typing import Literal
# Esquema base con campos comunes (opcional, pero ayuda a no repetir código)
class UserBase(BaseModel):
    username: str
    email: EmailStr  # Usar EmailStr valida automáticamente que sea un correo real
    role: Optional[str] = "client"  # 👈 "client" o "nutritionist". Por defecto es cliente.

class UserCreate(UserBase):
    pass

class RegisterUser(UserBase):
    password: str

class LoginUser(BaseModel):
    email: EmailStr
    password: str

# 🚀 ESTE ES EL QUE TE FALTABA
class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    avatar_url: Optional[str] = None  # Por si en el futuro quieren cambiar su foto "premium" 😎
    role: Optional[str] = None  # Por si cambia de rol
    


class UserStatusUpdate(BaseModel):
    status: Literal[
        "active",
        "inactive",
        "suspended"
    ]

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str  # 👈 Lo exponemos en la respuesta para que el Front sepa qué vistas mostrar
    avatar_url: Optional[str] = None
    status: Optional[str]
    class Config:
        from_attributes = True