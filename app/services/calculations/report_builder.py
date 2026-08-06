# app/services/calculations/report_builder.py
from typing import Dict, Any
from .isak_formulas import (
    calculate_bmi,
    calculate_jackson_pollock_7,
    siri_fat_percentage,
    calculate_corrected_perimeters,
    calculate_somatotype_heath_carter,
    calculate_energy_katch_mcardle,
)

def build_full_report_from_raw_json(raw_data: Dict[str, Any]) -> Dict[str, Any]:
    """Toma el JSON crudo del paciente y genera un reporte ISAK exhaustivo."""
    patient = raw_data.get("patient", {})
    profile = patient.get("profile", {})
    measurements = raw_data.get("measurements", {})
    skinfolds = raw_data.get("skinfolds", {})
    perimeters = raw_data.get("perimeters", {})
    breadths = raw_data.get("breadths", {})

    weight_kg = measurements.get("weight", 0.0)
    height_cm = measurements.get("height", 0.0)
    height_m = height_cm / 100.0
    age = profile.get("age", 25)
    is_male = profile.get("sex", "M").upper() == "M"

    # 1. IMC
    bmi_val, bmi_class = calculate_bmi(weight_kg, height_m)

    # 2. Sumatorias de pliegues
    sum_6_skinfolds = round(
        skinfolds.get("triceps", 0) + skinfolds.get("subscapular", 0) +
        skinfolds.get("suprailiac", 0) + skinfolds.get("abdominal", 0) +
        skinfolds.get("thigh", 0) + skinfolds.get("calf", 0), 2
    )

    # 3. Composición Corporal (Jackson & Pollock 7 + Siri)
    density = calculate_jackson_pollock_7(skinfolds, age, is_male)
    fat_pct = siri_fat_percentage(density)
    fat_kg = round(weight_kg * (fat_pct / 100), 2)
    lean_kg = round(weight_kg - fat_kg, 2)

    # 4. FFMI
    raw_ffmi = lean_kg / (height_m ** 2) if height_m > 0 else 0
    normalized_ffmi = raw_ffmi + (6.1 * (1.80 - height_m)) if height_m > 0 else 0

    # 5. Perímetros Corregidos
    corrected_perim = calculate_corrected_perimeters(perimeters, skinfolds)

    # 6. Índices de Salud / Riesgo Cardiovascular
    waist = perimeters.get("waist", 0)
    hip = perimeters.get("hip", 0)
    whr = round(waist / hip, 2) if hip > 0 else 0
    whtr = round(waist / height_cm, 2) if height_cm > 0 else 0

    # 7. Somatotipo
    somatotype = calculate_somatotype_heath_carter(
        skinfolds, perimeters, breadths, height_cm, weight_kg
    )

    # 8. Gasto Energético
    energy = calculate_energy_katch_mcardle(
        lean_kg, profile.get("activity_level", "moderate")
    )

    # Respuesta estructurada
    return {
        "assessment_id": raw_data.get("id"),
        "patient": {
            "name": patient.get("username"),
            "email": patient.get("email"),
            "age": age,
            "sex": profile.get("sex"),
            "goal": profile.get("goal")
        },
        "anthropometry_summary": {
            "weight_kg": weight_kg,
            "height_cm": height_cm,
            "bmi": bmi_val,
            "bmi_classification": bmi_class,
            "sum_6_skinfolds_mm": sum_6_skinfolds
        },
        "body_composition": {
            "density": density,
            "body_fat_percentage": fat_pct,
            "fat_mass_kg": fat_kg,
            "lean_mass_kg": lean_kg,
            "ffmi": round(raw_ffmi, 2),
            "normalized_ffmi": round(normalized_ffmi, 2)
        },
        "muscularity_corrected_perimeters": corrected_perim,
        "health_ratios": {
            "waist_hip_ratio": whr,
            "waist_height_ratio": whtr,
            "risk_level": "Bajo" if whtr < 0.50 else "Elevado"
        },
        "somatotype": somatotype,
        "energy_expenditure": {
            "bmr_kcal": energy["bmr_kcal"],
            "tdee_kcal": energy["tdee_kcal"],
            "target_calories": profile.get("calories_goal")
        },
        "vitals": {
            "heart_rate": measurements.get("heart_rate"),
            "blood_pressure": f"{measurements.get('systolic_pressure')}/{measurements.get('diastolic_pressure')}"
        }
    }