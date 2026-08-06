from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship # <-- ¡Faltaba esta importación!
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    avatar_url = Column(String, nullable=True, default="https://api.dicebear.com/7.x/bottts/svg?seed=default")
    # 🚀 NUEVO CAMPO: Por defecto todos son 'client'
    role = Column(String, default="client", nullable=False)
    status = Column(String, default="active", nullable=False)
    
    # Relaciones
    tasks = relationship("Task", backref="user", cascade="all, delete-orphan") # <-- Agregada para conectar con Task
    meal_entries = relationship("MealEntry", backref="user", cascade="all, delete-orphan")
    profile = relationship("UserProfile",backref="user",uselist=False)
    nutritionist_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
   # =========================================================================
    # 🔄 NUEVAS RELACIONES ACTUALIZADAS (Adiós IsakMeasurement, Hola Assessment)
    # =========================================================================
    
    # Historial de evaluaciones que ha recibido este usuario como PACIENTE
    assessments_as_patient = relationship("Assessment", foreign_keys="[Assessment.patient_id]", back_populates="patient",cascade="all, delete-orphan")
    
    # Historial de evaluaciones que este usuario ha realizado como NUTRICIONISTA
    # (Nota: Asegúrate de tener el campo nutritionist_id en tu modelo Assessment si deseas trackear quién la hizo)
    assessments_as_nutritionist = relationship("Assessment", foreign_keys="[Assessment.nutritionist_id]", back_populates="nutritionist")    

    # Así se conectará en el futuro tu modelo User con Finanzas:

    # 💳 NUEVAS RELACIONES DE FINANZAS
    financial_accounts = relationship("FinancialAccount", back_populates="user", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="user", cascade="all, delete-orphan")