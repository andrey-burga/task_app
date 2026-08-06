from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AssessmentMeasurement(Base):
    __tablename__ = "assessment_measurements"

    id = Column(Integer, primary_key=True)

    # Añadido index=True para acelerar los JOINs y filtros históricos
    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True
    )

    # Variables antropométricas base (Críticas para IMC, FFMI, Somatotipo, etc.)
    weight = Column(Float, nullable=False)
    height = Column(Float, nullable=False)

    # Signos Vitales Clínicos
    heart_rate = Column(Float)
    systolic_pressure = Column(Float)
    diastolic_pressure = Column(Float)

    # Relación inversa unida perfectamente al back_populates de Assessment
    assessment = relationship(
        "Assessment",
        back_populates="measurements"
    )