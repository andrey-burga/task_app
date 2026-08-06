from pydantic import BaseModel, Field, AliasChoices, field_validator, ConfigDict
from typing import Optional, Any
from datetime import datetime


# Función auxiliar para convertir cadenas vacías "" a None
def empty_string_to_none(v: Any) -> Any:
    if v == "":
        return None
    return v


# ==========================================
# 1. Componentes Internos (Creación)
# ==========================================

class AssessmentMeasurementCreate(BaseModel):
    weight: float = Field(..., description="Peso corporal en kg", gt=0)
    height: float = Field(..., description="Estatura en cm o metros", gt=0)

    heart_rate: Optional[float] = Field(None, description="Frecuencia cardíaca en ppm", gt=0)
    systolic_pressure: Optional[float] = Field(None, description="Presión sistólica en mmHg", gt=0)
    diastolic_pressure: Optional[float] = Field(None, description="Presión diastólica en mmHg", gt=0)

    _clean_empty = field_validator('*', mode='before')(empty_string_to_none)


class AssessmentSkinfoldCreate(BaseModel):
    triceps: Optional[float] = Field(None, ge=0)
    biceps: Optional[float] = Field(None, ge=0)
    subscapular: Optional[float] = Field(None, ge=0)
    suprailiac: Optional[float] = Field(None, ge=0)
    abdominal: Optional[float] = Field(None, ge=0)
    thigh: Optional[float] = Field(None, ge=0)
    calf: Optional[float] = Field(None, ge=0)
    chest: Optional[float] = Field(None, ge=0)
    iliac_crest: Optional[float] = Field(None, ge=0)
    axilla: Optional[float] = Field(None, ge=0)

    _clean_empty = field_validator('*', mode='before')(empty_string_to_none)


class AssessmentPerimeterCreate(BaseModel):
    waist: Optional[float] = Field(None, gt=0)
    neck: Optional[float] = Field(None, gt=0)
    arm_flexed: Optional[float] = Field(None, gt=0)
    calf: Optional[float] = Field(None, gt=0)
    shoulder: Optional[float] = Field(None, gt=0)
    chest: Optional[float] = Field(None, gt=0)
    abdomen: Optional[float] = Field(None, gt=0)
    hip: Optional[float] = Field(None, gt=0)
    arm_relaxed: Optional[float] = Field(None, gt=0)
    forearm: Optional[float] = Field(None, gt=0)
    thigh: Optional[float] = Field(None, gt=0)

    _clean_empty = field_validator('*', mode='before')(empty_string_to_none)


class AssessmentBreadthCreate(BaseModel):
    humerus: Optional[float] = Field(None, gt=0)
    femur: Optional[float] = Field(None, gt=0)
    biacromial: Optional[float] = Field(None, gt=0)
    wrist: Optional[float] = Field(None, gt=0)
    biiliocristal: Optional[float] = Field(None, gt=0)
    ankle: Optional[float] = Field(None, gt=0)

    _clean_empty = field_validator('*', mode='before')(empty_string_to_none)


# ==========================================
# 2. Esquema Principal de Entrada (POST /)
# ==========================================

class AssessmentCreate(BaseModel):
    patient_id: int
    measurements: AssessmentMeasurementCreate
    next_visit: Optional[datetime] = None
    breadths: Optional[AssessmentBreadthCreate] = Field(
        default=None, 
        validation_alias=AliasChoices('breadths', 'breadth')
    )
    skinfolds: Optional[AssessmentSkinfoldCreate] = None
    perimeters: Optional[AssessmentPerimeterCreate] = None
    
    notes: Optional[str] = None
    recommendations: Optional[str] = None

    @field_validator('skinfolds', 'perimeters', 'breadths', mode='before')
    @classmethod
    def clean_empty_subobjects(cls, v):
        if isinstance(v, dict):
            if all(val == "" or val is None for val in v.values()):
                return None
        return v


# ==========================================
# 3. Esquemas de Respuesta (Response / Out)
# ==========================================

class AssessmentMeasurementResponse(AssessmentMeasurementCreate):
    id: int
    assessment_id: int
    model_config = ConfigDict(from_attributes=True)


class AssessmentSkinfoldResponse(AssessmentSkinfoldCreate):
    id: int
    assessment_id: int
    model_config = ConfigDict(from_attributes=True)


class AssessmentPerimeterResponse(AssessmentPerimeterCreate):
    id: int
    assessment_id: int
    model_config = ConfigDict(from_attributes=True)


class AssessmentBreadthResponse(AssessmentBreadthCreate):
    id: int
    assessment_id: int
    model_config = ConfigDict(from_attributes=True)


# --- PERFIL Y PACIENTE ---

class UserProfileOut(BaseModel):
    age: Optional[int] = None
    sex: Optional[str] = None
    activity_level: Optional[str] = None
    goal: Optional[str] = None
    calories_goal: Optional[int] = None
    protein_goal: Optional[int] = None
    carbs_goal: Optional[int] = None
    fats_goal: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)


class PatientInfoOut(BaseModel):
    id: int
    username: str
    email: str
    profile: Optional[UserProfileOut] = None

    model_config = ConfigDict(from_attributes=True)


# --- RESPUESTA COMPLETA DE EVALUACIÓN ---

class AssessmentFullResponse(BaseModel):
    id: int
    patient_id: int
    nutritionist_id: Optional[int] = None
    measured_at: datetime
    next_visit: Optional[datetime] = None
    notes: Optional[str] = None
    recommendations: Optional[str] = None
    
    # Datos cargados desde la relación UserProfile
    patient: Optional[PatientInfoOut] = None

    # Tablas anidadas ISAK
    measurements: Optional[AssessmentMeasurementResponse] = None
    skinfolds: Optional[AssessmentSkinfoldResponse] = None
    perimeters: Optional[AssessmentPerimeterResponse] = None
    breadths: Optional[AssessmentBreadthCreate] = Field(
        default=None, 
        validation_alias=AliasChoices('breadths', 'breadth')
    )   

    model_config = ConfigDict(from_attributes=True)

class AssessmentResultResponse(BaseModel):
    id: int
    assessment_id: int
    bmi: Optional[float] = None
    body_density: Optional[float] = None
    body_fat_percentage: Optional[float] = None
    fat_mass: Optional[float] = None
    lean_mass: Optional[float] = None
    skeletal_muscle_mass: Optional[float] = None
    bone_mass: Optional[float] = None
    residual_mass: Optional[float] = None
    skin_mass: Optional[float] = None
    ffmi: Optional[float] = None
    fmi: Optional[float] = None
    bmr: Optional[float] = None
    tdee: Optional[float] = None
    ideal_weight: Optional[float] = None
    visceral_fat: Optional[float] = None
    body_age: Optional[float] = None
    metabolic_age: Optional[float] = None
    somatotype: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)