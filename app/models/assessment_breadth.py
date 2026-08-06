from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AssessmentBreadth(Base):
    __tablename__ = "assessment_breadths"

    id = Column(Integer, primary_key=True)

    # Añadido index=True para acelerar las búsquedas y joins estructurados
    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id", ondelete="CASCADE"),
        unique=True,
        index=True
    )

    # Diámetros óseos (en cm)
    humerus = Column(Float, nullable=False)      # Crítico para Somatotipo (Biepicondilar de húmero)
    femur = Column(Float, nullable=False)        # Crítico para Somatotipo (Biepicondilar de fémur)
    
    wrist = Column(Float)                        # Diámetro de la muñeca (Estiloideo)
    ankle = Column(Float)                        # Diámetro del tobillo (Bimaléolar)
    biacromial = Column(Float)                   # Diámetro biacromial (Hombros)
    biiliocristal = Column(Float)                # Diámetro bicrestal (Cadera ósea)

    # 💥 CORREGIDO: back_populates ahora apunta a 'breadths' en plural
    assessment = relationship(
        "Assessment", 
        back_populates="breadth"
    )