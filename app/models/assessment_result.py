from sqlalchemy import Column, Integer, Float, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class AssessmentResult(Base):
    __tablename__ = "assessment_results"

    id = Column(Integer, primary_key=True)

    # Añadido index=True para acelerar los JOINs y búsquedas por evaluación
    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id", ondelete="CASCADE"),
        unique=True,
        index=True
    )

    # Índices y Composición Básica
    bmi = Column(Float)
    body_density = Column(Float)
    body_fat_percentage = Column(Float)
    fat_mass = Column(Float)
    lean_mass = Column(Float)

    # Fraccionamiento Antropométrico Avanzado (Opcionales por ahora)
    skeletal_muscle_mass = Column(Float)
    bone_mass = Column(Float)
    residual_mass = Column(Float)
    skin_mass = Column(Float)

    # Índices de Masa Grasa y Libre de Grasa
    ffmi = Column(Float)
    fmi = Column(Float)

    # Gasto Energético y Metabolismo
    bmr = Column(Float)
    tdee = Column(Float)
    ideal_weight = Column(Float)

    # Parámetros Clínicos / Bioimpedancia
    visceral_fat = Column(Float)
    body_age = Column(Float)
    metabolic_age = Column(Float)

    # Clasificación de Forma Corporal
    somatotype = Column(String)

    # Relación Inversa
    assessment = relationship(
        "Assessment",
        back_populates="results"
    )