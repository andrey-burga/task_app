from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class AssessmentReport(Base):
    __tablename__ = "assessment_reports"

    id = Column(Integer, primary_key=True)

    # Añadido index=True y unique=True para asegurar el comportamiento 1:1 real
    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id", ondelete="CASCADE"),
        unique=True,
        index=True
    )

    pdf_url = Column(String, nullable=False)

    generated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now()
    )

    # Relación inversa unida perfectamente al back_populates
    assessment = relationship(
        "Assessment",
        back_populates="report"
    )