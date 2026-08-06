from sqlalchemy.orm import Session

from app.models.assessment import Assessment
from app.models.user import User
from app.models.assessment_measurement import AssessmentMeasurement
from app.models.assessment_skinfold import AssessmentSkinfold
from app.models.assessment_perimeter import AssessmentPerimeter
from app.models.assessment_breadth import AssessmentBreadth
from app.models.assessment_result import AssessmentResult
from sqlalchemy.orm import Session, joinedload
from app.models.assessment import Assessment # Asumiendo que así se llama tu modelo principal
from app.models.user_profile import UserProfile # Asegúrate de importar tus modelos reales
from fastapi import HTTPException, status
class AssessmentRepository:

    @staticmethod
    def create_assessment(db: Session, assessment: Assessment):
        db.add(assessment)
        db.flush()
        return assessment

    @staticmethod
    def create_measurements(db: Session, measurements: AssessmentMeasurement):
        db.add(measurements)

    @staticmethod
    def create_skinfolds(db: Session, skinfolds: AssessmentSkinfold):
        db.add(skinfolds)

    @staticmethod
    def create_perimeters(db: Session, perimeters: AssessmentPerimeter):
        db.add(perimeters)

    @staticmethod
    def create_breadths(db: Session, breadths: AssessmentBreadth):
        db.add(breadths)

    @staticmethod
    def create_results(db: Session, results: AssessmentResult):
        db.add(results)
        
    @staticmethod
    def get_results_by_patient(db: Session, patient_id: int):
        """
        Obtiene únicamente los resultados calculados de las evaluaciones de un paciente específico.
        """
        # 1. Validamos que el paciente exista (o tenga perfil)
        profile = db.query(UserProfile).filter(UserProfile.user_id == patient_id).first()
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Perfil del paciente no encontrado"
            )
            
        # 2. Consultamos uniendo Assessment y AssessmentResult
        results = (
            db.query(AssessmentResult)
            .join(Assessment, AssessmentResult.assessment_id == Assessment.id)
            .filter(Assessment.patient_id == patient_id)
            .all()
        )
        
        return results
        

    @staticmethod
    def save(db: Session):
        db.commit()

    @staticmethod
    def refresh(db: Session, assessment):
        db.refresh(assessment)
        return assessment
    
    @staticmethod
    def get_history_by_patient(db: Session, patient_id: int):
        return (
            db.query(Assessment)
            .filter(Assessment.patient_id == patient_id)
            .order_by(Assessment.measured_at.desc())  # Más reciente primero
            .options(
                # 🚀 Carga anidada: Assessment -> Patient (User) -> Profile (UserProfile)
                joinedload(Assessment.patient).joinedload(User.profile),
                
                # Relaciones de mediciones ISAK
                joinedload(Assessment.measurements),
                joinedload(Assessment.skinfolds),
                joinedload(Assessment.perimeters),
                joinedload(Assessment.breadth),
                joinedload(Assessment.results)
            )
            .all()
        )