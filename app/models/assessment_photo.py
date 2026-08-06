from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AssessmentPhoto(Base):
    __tablename__ = "assessment_photos"

    id = Column(Integer, primary_key=True)

    # Añadido index=True y nullable=False por integridad referencial
    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Posición anatómica: 'frontal', 'perfil_izquierdo', 'posterior', etc.
    position = Column(String, nullable=False)

    # Ruta o URL del bucket (S3, Cloudinary, etc.) donde se almacena el avatar/foto
    image_url = Column(String, nullable=False)

    # Relación inversa perfectamente sincronizada en formato 1:N
    assessment = relationship(
        "Assessment",
        back_populates="photos"
    )