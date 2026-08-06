from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from typing import List
import logging
from typing import Dict

from app.database import get_db
from app.services.auth_service import service_get_current_user
from app.schemas.assessment_schema import AssessmentCreate, AssessmentFullResponse
from app.services.assessment_service import AssessmentService
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.auth_service import service_get_current_user
from app.models.user import User
# Asegúrate de importar tus modelos correctamente
from app.models.user import User
from app.models.assessment import Assessment # O el nombre de tu modelo de evaluaciones
from sqlalchemy import desc
from app.schemas.assessment_schema import AssessmentResultResponse
from app.services.report_service import ReportService
from fastapi.responses import StreamingResponse
from app.services.pdf_service import generate_pdf_report

# Configuración de logs para capturar errores internos en consola de desarrollo
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/assessments",
    tags=["Assessments (Evaluaciones Físicas)"]
)


@router.post("/", response_model=AssessmentFullResponse, status_code=status.HTTP_201_CREATED)
def create_assessment(
    assessment_data: AssessmentCreate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """
    Registra una nueva evaluación física completa vinculando al nutricionista logueado.
    """
    # 1. Validación de Rol (solo nutricionistas crean evaluaciones)
    if getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="No tienes permisos para registrar evaluaciones físicas."
        )

    try:
        # Pasamos db, los datos del JSON y el ID del nutricionista actual
        return AssessmentService.create_full_assessment(
            db=db, 
            assessment_data=assessment_data, 
            nutritionist_id=current_user.id
        )
    except ValueError as val_err:
        # Aquí caen los errores controlados de tus fórmulas matemáticas (ej: peso <= 0 o perímetros incoherentes)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err)
        )
    except Exception as e:
        # 💥 CLAVE: Registramos el error real con su traza completa en la consola del backend para poder solucionarlo
        logger.error(f"Fallo inesperado en create_assessment: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno del servidor al procesar la antropometría."
        )


@router.get("/patient/{patient_id}", response_model=List[AssessmentFullResponse])
def get_patient_assessment_history(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """
    Obtiene el historial cronológico de evaluaciones físicas generales de un paciente específico.
    
    🔒 **SEGURIDAD:** Solo permitido para el propio paciente o profesionales de la salud.
    """
    # Validación de seguridad básica
    if current_user.id != patient_id and getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes acceso al historial de este paciente."
        )
        
    # Consumimos el servicio implementado
    return AssessmentService.get_history_by_patient(db=db, patient_id=patient_id)

@router.get("/nutritionist/my-patients", response_model=List[dict])
def get_nutritionist_patients(
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    if getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acceso denegado."
        )

    # Buscamos a los usuarios asignados a este nutricionista
    patients = db.query(User).filter(User.nutritionist_id == current_user.id).all()
    
    result = []
    for p in patients:
        # Buscamos la evaluación más reciente de este paciente que tenga una próxima visita registrada
        latest_assessment = (
            db.query(Assessment)
            .filter(Assessment.patient_id == p.id)
            .filter(Assessment.next_visit != None)
            .order_by(desc(Assessment.measured_at)) # O el campo de fecha que uses para ordenar tus evaluaciones
            .first()
        )

        result.append({
            "id": p.id,
            "username": p.username,
            "first_name": getattr(p, "first_name", ""),
            "last_name": getattr(p, "last_name", ""),
            "email": p.email,
            "avatar_url": p.avatar_url,
            "next_visit": latest_assessment.next_visit if latest_assessment else None,
            "notes": latest_assessment.recommendations or latest_assessment.notes if latest_assessment else None,
            "assessment_id": latest_assessment.id if latest_assessment else None
        })
    
    return result

class AssignPatientRequest(BaseModel):
    email: str

@router.post("/assign-patient", status_code=status.HTTP_200_OK)
def assign_patient_by_email(
    payload: AssignPatientRequest,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """
    Busca a un usuario por su email y lo vincula formalmente con el nutricionista logueado.
    """
    if getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para realizar esta acción."
        )

    patient = db.query(User).filter(User.email == payload.email).first()
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró ningún usuario registrado con ese correo."
        )

    if patient.role == "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes asignar a otro nutricionista como paciente."
        )

    # 💥 AQUÍ ESTABA EL DETALLE: Guarda la asignación real en la BD
    # (Asegúrate de tener un campo nutritionist_id en tu tabla de usuarios o ajustarlo según tu esquema)
    try:
        patient.nutritionist_id = current_user.id
        db.commit()
        db.refresh(patient)
    except Exception as e:
        db.rollback()
        logger.error(f"Error al asignar paciente: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al guardar la asignación en la base de datos."
        )

    return {
        "message": f"¡Paciente {patient.username} asignado exitosamente!",
        "patient": {
            "id": patient.id,
            "username": patient.username,
            "email": patient.email
        }
    }

@router.get("/patient/{patient_id}/results", response_model=List[AssessmentResultResponse])
def get_patient_assessment_results(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """
    Obtiene únicamente los resultados calculados de las evaluaciones de un paciente específico.
    
    🔒 **SEGURIDAD:** Solo permitido para el propio paciente o profesionales de la salud.
    """
    # 1. Validación de seguridad y permisos
    if current_user.id != patient_id and getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes acceso a los resultados de este paciente."
        )
        
    # 2. Consumimos el servicio correspondiente para traer los resultados
    return AssessmentService.get_results_by_patient(db=db, patient_id=patient_id)


@router.get("/patient/{patient_id}/assessments/history", response_model=list[dict])
def get_patient_assessments_history(
    patient_id: int,
    limit: int = 5,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """
    Devuelve un historial resumido de las últimas evaluaciones del paciente 
    para que el front pueda mostrarlas y permitir elegir una.
    """
    if current_user.id != patient_id and getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes acceso al historial de este paciente."
        )

    assessments = (
        db.query(Assessment)
        .filter(Assessment.patient_id == patient_id)
        .order_by(desc(Assessment.measured_at))
        .limit(limit)
        .all()
    )

    # Retornas un resumen ligero (ID, fecha, etc.)
    return [
        {
            "assessment_id": a.id,
            "measured_at": a.measured_at,
            # Puedes agregar un título descriptivo si lo deseas
        }
        for a in assessments
    ]

@router.get("/patient/{patient_id}/full-report", response_model=dict)
def get_patient_full_dynamic_report(
    patient_id: int,
    assessment_id: int | None = None, # <-- Opcional
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """
    Calcula el informe completo. Si se pasa assessment_id, usa esa. 
    Si viene en None, por defecto busca la más reciente.
    """
    if current_user.id != patient_id and getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes acceso a los informes de este paciente."
        )

    query = db.query(Assessment).filter(Assessment.patient_id == patient_id)

    if assessment_id:
        query = query.filter(Assessment.id == assessment_id)
    else:
        query = query.order_by(desc(Assessment.measured_at))

    target_assessment = query.first()

    if not target_assessment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró la evaluación solicitada."
        )

    try:
        full_report = ReportService.generate_full_report_from_assessment_obj(target_assessment)
        return full_report
    except Exception as e:
        logger.error(f"Error calculando reporte dinámico: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error procesando la matemática del reporte antropométrico."
        )


@router.get("/patient/{patient_id}/pdf-report")
def download_patient_pdf_report(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """
    Genera y descarga directamente el PDF de la última evaluación del paciente.
    """
    if current_user.id != patient_id and getattr(current_user, "role", None) != "nutritionist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para descargar este reporte."
        )

    # 1. Obtener la última evaluación
    latest_assessment = (
        db.query(Assessment)
        .filter(Assessment.patient_id == patient_id)
        .order_by(desc(Assessment.measured_at))
        .first()
    )

    if not latest_assessment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El paciente no tiene evaluaciones registradas."
        )

    # 2. Generar el diccionario de datos
    full_report = ReportService.generate_full_report_from_assessment_obj(latest_assessment)

    # 3. Construir el PDF
    pdf_file = generate_pdf_report(full_report)

    # 4. Retornar como descarga directa
    filename = f"Reporte_ISAK_{full_report['patient']['username']}_{latest_assessment.id}.pdf"
    return StreamingResponse(
        pdf_file,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )