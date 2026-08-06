from sqlalchemy.orm import Session
from datetime import date
from fastapi import HTTPException, status

from app.repositories.assessment_repository import AssessmentRepository
from app.models.assessment import Assessment
from app.models.assessment_measurement import AssessmentMeasurement
from app.models.assessment_skinfold import AssessmentSkinfold
from app.models.assessment_perimeter import AssessmentPerimeter
from app.models.assessment_breadth import AssessmentBreadth
from app.models.assessment_result import AssessmentResult
from app.models.user_profile import UserProfile 
from app.schemas.assessment_schema import AssessmentCreate 

# 🔥 Importamos únicamente el orquestador centralizado que repara los fallbacks
from app.services.calculations.report_generator import generate_full_fitness_report

class AssessmentService:

    @staticmethod
    def _calculate_age(birth_date: date) -> int:
        if not birth_date:
            return 30  # Fallback seguro por si no hay fecha
        today = date.today()
        return today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))

    @staticmethod
    def create_full_assessment(db: Session, assessment_data: AssessmentCreate, nutritionist_id: int) -> Assessment:
        try:
            # 0. Obtener datos demográficos reales del paciente
            profile = db.query(UserProfile).filter(UserProfile.user_id == assessment_data.patient_id).first()
            if not profile:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Perfil del paciente no encontrado")
            
            is_male = profile.sex in ["M", "male", "Male"]
            ##age = AssessmentService._calculate_age(profile.birth_date)
            age = profile.age

            # 1. Crear el Assessment base
            db_assessment = Assessment(
                patient_id=assessment_data.patient_id,
                nutritionist_id=nutritionist_id, 
                notes=assessment_data.notes,
                recommendations=assessment_data.recommendations,
                next_visit=assessment_data.next_visit
            )
            AssessmentRepository.create_assessment(db, db_assessment)
            db.flush() # 🔥 Clave: Genera el ID en la BD sin comprometer la transacción todavía
            assessment_id = db_assessment.id 

            # 2. Guardar Mediciones generales en crudo
            if assessment_data.measurements:
                db_measurements = AssessmentMeasurement(
                    assessment_id=assessment_id, 
                    **assessment_data.measurements.model_dump()
                )
                AssessmentRepository.create_measurements(db, db_measurements)

            # 3. Guardar Pliegues en crudo
            if assessment_data.skinfolds:
                db_skinfolds = AssessmentSkinfold(
                    assessment_id=assessment_id, 
                    **assessment_data.skinfolds.model_dump()
                )
                AssessmentRepository.create_skinfolds(db, db_skinfolds)

            # 4. Guardar Perímetros en crudo
            if assessment_data.perimeters:
                db_perimeters = AssessmentPerimeter(
                    assessment_id=assessment_id, 
                    **assessment_data.perimeters.model_dump()
                )
                AssessmentRepository.create_perimeters(db, db_perimeters)

            # 5. Guardar Diámetros en crudo
            if assessment_data.breadths:
                db_breadths = AssessmentBreadth(
                    assessment_id=assessment_id, 
                    **assessment_data.breadths.model_dump()
                )
                AssessmentRepository.create_breadths(db, db_breadths)

            # =================================================================
            # 🔥 PASO 6: PROCESAR CÁLCULOS USANDO EL ORQUESTADOR REPARADO
            # =================================================================
            if assessment_data.measurements:
                # Extraemos diccionarios limpios solo si el nutricionista envió el bloque completo
                skinfolds_dict = assessment_data.skinfolds.model_dump() if assessment_data.skinfolds else None
                perimeters_dict = assessment_data.perimeters.model_dump() if assessment_data.perimeters else None
                breadths_dict = assessment_data.breadths.model_dump() if assessment_data.breadths else None
                
                # Nivel de actividad por defecto (puedes mapearlo en el perfil del usuario si lo deseas)
                activity_level = getattr(profile, "activity_level", "sedentario")

                # Ejecutamos la matemática centralizada de forma segura
                calculated_results = generate_full_fitness_report(
                    weight_kg=assessment_data.measurements.weight,
                    height_cm=assessment_data.measurements.height,
                    age=age,
                    is_male=is_male,
                    activity_level=activity_level,
                    skinfolds_dict=skinfolds_dict,
                    perimeters_dict=perimeters_dict,
                    breadths_dict=breadths_dict
                )

                # Guardamos las métricas procesadas en la tabla de resultados
                db_results = AssessmentResult(
                    assessment_id=assessment_id,
                    **calculated_results
                )
                AssessmentRepository.create_results(db, db_results)
                if "tdee" in calculated_results:
                    # 1. Actualizamos el peso físico en el perfil si cambió
                    profile.weight = assessment_data.measurements.weight
                    
                    # 2. Asignamos el nuevo TDEE como la meta calórica
                    new_tdee = calculated_results["tdee"]
                    profile.calories_goal = int(new_tdee)
                    
                    # 3. Opcional: Aquí puedes calcular macronutrientes basados en el nuevo peso o calorías
                    # Ejemplo básico de macros (puedes ajustarlo a tu lógica de nutrición):
                    # Proteína: 2g por kg de peso
                    profile.protein_goal = int(profile.weight * 2.0)
                    # Grasas: 25% de las calorías totales / 9 kcal por gramo
                    profile.fats_goal = int((new_tdee * 0.25) / 9)
                    # Carbohidratos: El resto de las calorías / 4 kcal por gramo
                    protein_cals = profile.protein_goal * 4
                    fat_cals = profile.fats_goal * 9
                    carb_cals = new_tdee - (protein_cals + fat_cals)
                    profile.carbs_goal = max(0, int(carb_cals / 4))
            # 7. Confirmar la transacción completa de manera atómica
            AssessmentRepository.save(db)
            return AssessmentRepository.refresh(db, db_assessment)

        except Exception as e:
            db.rollback()  # Revierte absolutamente todo si falla una sola inserción
            raise e
    
    @staticmethod
    def get_history_by_patient(db: Session, patient_id: int):
        return AssessmentRepository.get_history_by_patient(db, patient_id)

    @staticmethod
    def get_results_by_patient(db: Session, patient_id: int):
        """
        Obtiene únicamente los resultados calculados de las evaluaciones de un paciente específico.
        """
        # 1. Validamos que el paciente exista
        profile = db.query(UserProfile).filter(UserProfile.user_id == patient_id).first()
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Perfil del paciente no encontrado"
            )
            
        # 2. Llamamos al repositorio para traer los resultados asociados al paciente
        return AssessmentRepository.get_results_by_patient(db, patient_id)