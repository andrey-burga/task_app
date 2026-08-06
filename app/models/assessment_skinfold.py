from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AssessmentSkinfold(Base):
    __tablename__ = "assessment_skinfolds"

    id = Column(Integer, primary_key=True)

    # Añadido index=True para optimizar las búsquedas 1:1
    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id", ondelete="CASCADE"),
        unique=True,
        index=True
    )

    # Pliegues estándar e ISAK
    triceps = Column(Float)
    biceps = Column(Float)
    subscapular = Column(Float)
    chest = Column(Float)          # Requerido para JP7 Hombres
    axilla = Column(Float)       # <- Añádelo aquí si tu JP7 lo calcula estrictamente
    iliac_crest = Column(Float)    # Pliegue de la cresta ilíaca
    suprailiac = Column(Float)     # Requerido para Somatotipo y JP7
    abdominal = Column(Float)      # Requerido para JP7 y Somatotipo
    thigh = Column(Float)          # Requerido para JP7
    calf = Column(Float)           # Requerido para Somatotipo (Pantorrilla medial)

    # Relación inversa unida perfectamente al back_populates de Assessment
    assessment = relationship(
        "Assessment",
        back_populates="skinfolds"
    )