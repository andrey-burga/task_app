from typing import Dict, Any, Optional
import logging
from app.services.calculations.isak_formulas import (
    calculate_bmi,
    calculate_jackson_pollock_7,
    siri_fat_percentage,
    calculate_corrected_perimeters,
    calculate_somatotype_heath_carter,
    calculate_energy_katch_mcardle,
)
from app.services.charts.chart_service import ChartService

logger = logging.getLogger(__name__)

class ReportService:
    
    @staticmethod
    def _extract_dict_from_orm(obj) -> Dict[str, float]:
        """Convierte un objeto ORM de SQLAlchemy a un diccionario limpio de floats de forma segura."""
        if not obj:
            return {}
        if isinstance(obj, dict):
            return obj
        
        try:
            return {
                key: getattr(obj, key)
                for key in obj.__table__.columns.keys()
                if getattr(obj, key) is not None
            }
        except Exception as e:
            logger.warning(f"No se pudo extraer diccionario del objeto ORM: {e}")
            return {}

    @classmethod
    def generate_full_report_from_assessment_obj(cls, assessment) -> Dict[str, Any]:
        """
        Recibe un objeto ORM de Assessment y genera el reporte dinámico ISAK de forma robusta.
        """
        if not assessment:
            raise ValueError("El objeto assessment no puede ser nulo.")

        patient = getattr(assessment, "patient", None)
        profile = getattr(patient, "profile", None) if patient else None
        
        # 1. Extracción segura de sub-modelos
        skinfolds = cls._extract_dict_from_orm(
            getattr(assessment, "skinfolds", None) or getattr(assessment, "skinfold", None)
        )
        perimeters = cls._extract_dict_from_orm(
            getattr(assessment, "perimeters", None) or getattr(assessment, "perimeter", None)
        )
        breadths = cls._extract_dict_from_orm(
            getattr(assessment, "breadths", None) or getattr(assessment, "breadth", None)
        )
        measurements_obj = getattr(assessment, "measurements", None) or getattr(assessment, "measurement", None)
        measurements = cls._extract_dict_from_orm(measurements_obj)

        # 2. Mediciones básicas con defaults seguros
        weight_kg = float(measurements.get("weight", 0.0) or 0.0)
        height_cm = float(measurements.get("height", 0.0) or 0.0)
        height_m = height_cm / 100.0 if height_cm > 0 else 0.0
        
        age = getattr(profile, "age", 25) if profile else 25
        sex = getattr(profile, "sex", "M") if profile else "M"
        is_male = str(sex).upper() == "M"
        activity_level = getattr(profile, "activity_level", "moderate") if profile else "moderate"

        # 3. Métricas y Fórmulas ISAK
        bmi_val, bmi_class = calculate_bmi(weight_kg, height_m) if height_m > 0 else (0.0, "N/A")

        sum_6 = round(
            skinfolds.get("triceps", 0) + skinfolds.get("subscapular", 0) +
            skinfolds.get("suprailiac", 0) + skinfolds.get("abdominal", 0) +
            skinfolds.get("thigh", 0) + skinfolds.get("calf", 0), 2
        )

        density = calculate_jackson_pollock_7(skinfolds, age, is_male)
        fat_pct = siri_fat_percentage(density) if density else 0.0
        fat_kg = round(weight_kg * (fat_pct / 100), 2)
        lean_kg = round(weight_kg - fat_kg, 2)

        raw_ffmi = round(lean_kg / (height_m ** 2), 2) if height_m > 0 else 0.0
        normalized_ffmi = round(raw_ffmi + (6.1 * (1.80 - height_m)), 2) if height_m > 0 else 0.0

        corrected_perim = calculate_corrected_perimeters(perimeters, skinfolds)

        waist = perimeters.get("waist", 0) or 0
        hip = perimeters.get("hip", 0) or 0
        whr = round(waist / hip, 2) if hip > 0 else 0.0
        whtr = round(waist / height_cm, 2) if height_cm > 0 else 0.0

        somatotype = calculate_somatotype_heath_carter(
            skinfolds, perimeters, breadths, height_cm, weight_kg
        )

        energy = calculate_energy_katch_mcardle(lean_kg, activity_level)

        # 4. Generación segura de gráficos (Evita que un fallo gráfico rompa el reporte)
        charts = {}
        try:
            charts["body_composition"] = ChartService.body_composition_chart(fat_kg, lean_kg)
        except Exception as e:
            logger.error(f"Error generando gráfico de composición corporal: {e}")
            charts["body_composition"] = None

        try:
            charts["bmi"] = ChartService.bmi_chart(bmi_val)
        except Exception as e:
            logger.error(f"Error generando gráfico de IMC: {e}")
            charts["bmi"] = None

        try:
            charts["body_fat"] = ChartService.body_fat_chart(fat_pct)
        except Exception as e:
            logger.error(f"Error generando gráfico de grasa corporal: {e}")
            charts["body_fat"] = None

        # 5. Estructura de salida consolidada
        return {
            "assessment_id": getattr(assessment, "id", None),
            "measured_at": getattr(assessment, "measured_at", None),
            "patient": {
                "id": patient.id if patient else None,
                "username": getattr(patient, "username", "Desconocido"),
                "email": getattr(patient, "email", ""),
                "age": age,
                "sex": sex,
                "goal": getattr(profile, "goal", "Mantenimiento") if profile else "Mantenimiento"
            },
            "anthropometry_summary": {
                "weight_kg": weight_kg,
                "height_cm": height_cm,
                "bmi": bmi_val,
                "bmi_classification": bmi_class,
                "sum_6_skinfolds_mm": sum_6
            },
            "body_composition": {
                "density": density,
                "body_fat_percentage": fat_pct,
                "fat_mass_kg": fat_kg,
                "lean_mass_kg": lean_kg,
                "ffmi": raw_ffmi,
                "normalized_ffmi": normalized_ffmi
            },
            "muscularity_corrected_perimeters": corrected_perim,
            "health_ratios": {
                "waist_hip_ratio": whr,
                "waist_height_ratio": whtr,
                "risk_level": "Bajo" if whtr < 0.50 else "Elevado"
            },
            "somatotype": somatotype,
            "energy_expenditure": {
                "bmr_kcal": energy.get("bmr_kcal", 0),
                "tdee_kcal": energy.get("tdee_kcal", 0),
                "target_calories": getattr(profile, "calories_goal", None) if profile else None
            },
            "vitals": {
                "heart_rate": measurements.get("heart_rate"),
                "systolic_pressure": measurements.get("systolic_pressure"),
                "diastolic_pressure": measurements.get("diastolic_pressure")
            },
            "charts": charts,
            "notes": getattr(assessment, "notes", None)
        }