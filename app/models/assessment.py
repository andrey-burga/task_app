from sqlalchemy import Column, Integer, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)

    patient_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    # 💥 CORREGIDO: Cambiado a CASCADE para alinearse con nullable=False. 
    # Si prefieres que sea SET NULL, cambia nullable a True.
# Ajustado a nullable=True para pacientes independientes
    nutritionist_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"), 
        nullable=True
    )

    measured_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    notes = Column(Text)
    recommendations = Column(Text)
    next_visit = Column(DateTime(timezone=True))

    # Las contrapartes de las relaciones (back_populates)
    patient = relationship("User", foreign_keys=[patient_id], back_populates="assessments_as_patient")
    nutritionist = relationship("User", foreign_keys=[nutritionist_id], back_populates="assessments_as_nutritionist")
    
    # Relaciones 1:1 Anidadas
    skinfolds = relationship("AssessmentSkinfold", back_populates="assessment", cascade="all, delete-orphan", uselist=False)    
    perimeters = relationship("AssessmentPerimeter", back_populates="assessment", cascade="all, delete-orphan", uselist=False)
   
    breadth = relationship("AssessmentBreadth", back_populates="assessment", cascade="all, delete-orphan", uselist=False)
   
    measurements = relationship("AssessmentMeasurement", back_populates="assessment", cascade="all, delete-orphan", uselist=False)
    results = relationship("AssessmentResult", back_populates="assessment", cascade="all, delete-orphan", uselist=False)
    
    # Relaciones 1:N
    photos = relationship("AssessmentPhoto", back_populates="assessment", cascade="all, delete-orphan")
    report = relationship("AssessmentReport", back_populates="assessment", cascade="all, delete-orphan", uselist=False)