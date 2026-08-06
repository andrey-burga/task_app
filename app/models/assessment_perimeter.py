from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AssessmentPerimeter(Base):
    __tablename__ = "assessment_perimeters"

    id = Column(Integer, primary_key=True)

    # Añadido index=True para acelerar las búsquedas por evaluación
    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id", ondelete="CASCADE"),
        unique=True,
        index=True
    )

    # Circunferencias / Perímetros corporales (en cm)
    neck = Column(Float)
    shoulder = Column(Float)
    chest = Column(Float)
    waist = Column(Float)        # Crítico para la Marina (Hombres/Mujeres)
    abdomen = Column(Float)
    hip = Column(Float)          # Crítico para la Marina (Mujeres)
    arm_relaxed = Column(Float)
    arm_flexed = Column(Float)   # Crítico para Somatotipo
    forearm = Column(Float)
    thigh = Column(Float)
    calf = Column(Float)         # Crítico para Somatotipo

    # Relación inversa perfectamente sincronizada con Assessment.perimeters
    assessment = relationship(
        "Assessment",
        back_populates="perimeters"
    )