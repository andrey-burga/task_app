# app/services/calculations/isak_formulas.py
import math
from typing import Dict, Any, Tuple


def calculate_bmi(weight_kg: float, height_m: float) -> Tuple[float, str]:
    """Calcula el IMC y su clasificación OMS."""
    if height_m <= 0:
        return 0.0, "Desconocido"
    bmi = round(weight_kg / (height_m ** 2), 2)
    if bmi < 18.5:
        classification = "Bajo peso"
    elif bmi < 25.0:
        classification = "Normal"
    elif bmi < 30.0:
        classification = "Sobrepeso"
    else:
        classification = "Obesidad"
    return bmi, classification


def calculate_jackson_pollock_7(
    skinfolds: Dict[str, float], age: int, is_male: bool
) -> float:
    """Calcula la Densidad Corporal mediante Jackson & Pollock (7 pliegues)."""
    sum_7 = (
        skinfolds.get("chest", 0) +
        skinfolds.get("axilla", 0) +
        skinfolds.get("triceps", 0) +
        skinfolds.get("subscapular", 0) +
        skinfolds.get("abdominal", 0) +
        skinfolds.get("suprailiac", 0) +
        skinfolds.get("thigh", 0)
    )
    if is_male:
        density = 1.112 - (0.00043499 * sum_7) + (0.00000055 * (sum_7 ** 2)) - (0.00028826 * age)
    else:
        density = 1.097 - (0.00046971 * sum_7) + (0.00000056 * (sum_7 ** 2)) - (0.00012820 * age)
    return round(density, 5)


def siri_fat_percentage(density: float) -> float:
    """Convierte Densidad Corporal a % de Grasa mediante la ecuación de Siri."""
    if density <= 0:
        return 0.0
    fat_pct = ((4.95 / density) - 4.5) * 100
    return round(fat_pct, 2)


def calculate_corrected_perimeters(perimeters: Dict[str, float], skinfolds: Dict[str, float]) -> Dict[str, float]:
    """Calcula perímetros corregidos (descontando el pliegue cutáneo en cm)."""
    arm = perimeters.get("arm_relaxed", 0) - (math.pi * (skinfolds.get("triceps", 0) / 10))
    thigh = perimeters.get("thigh", 0) - (math.pi * (skinfolds.get("thigh", 0) / 10))
    calf = perimeters.get("calf", 0) - (math.pi * (skinfolds.get("calf", 0) / 10))
    
    return {
        "arm_corrected_cm": round(max(0, arm), 2),
        "thigh_corrected_cm": round(max(0, thigh), 2),
        "calf_corrected_cm": round(max(0, calf), 2)
    }


def calculate_somatotype_heath_carter(
    skinfolds: Dict[str, float],
    perimeters: Dict[str, float],
    breadths: Dict[str, float],
    height_cm: float,
    weight_kg: float
) -> Dict[str, Any]:
    """Calcula el Somatotipo según la metodología Heath-Carter."""
    if height_cm <= 0 or weight_kg <= 0:
        return {"endomorphy": 0, "mesomorphy": 0, "ectomorphy": 0, "classification": "Indeterminado"}

    # 1. Endomorfia
    sum_3 = (skinfolds.get("triceps", 0) + skinfolds.get("subscapular", 0) + skinfolds.get("suprailiac", 0)) * (170.18 / height_cm)
    endo = -0.7182 + (0.1451 * sum_3) - (0.00068 * (sum_3 ** 2)) + (0.0000014 * (sum_3 ** 3))

    # 2. Mesomorfia
    humerus = breadths.get("humerus", 0)
    femur = breadths.get("femur", 0)
    arm_c = perimeters.get("arm_flexed", 0) - (skinfolds.get("triceps", 0) / 10)
    calf_c = perimeters.get("calf", 0) - (skinfolds.get("calf", 0) / 10)
    meso = (0.858 * humerus) + (0.601 * femur) + (0.188 * arm_c) + (0.161 * calf_c) - (0.161 * height_cm) + 4.0

    # 3. Ectomorfia
    hwr = height_cm / (weight_kg ** (1/3))
    if hwr >= 40.75:
        ecto = (0.732 * hwr) - 28.58
    elif hwr > 38.25:
        ecto = (0.463 * hwr) - 17.63
    else:
        ecto = 0.1

    endo_val = round(max(0.1, endo), 2)
    meso_val = round(max(0.1, meso), 2)
    ecto_val = round(max(0.1, ecto), 2)

    # Clasificación
    if meso_val > endo_val and meso_val > ecto_val:
        label = "Mesomorfo"
    elif endo_val > meso_val and endo_val > ecto_val:
        label = "Endomorfo"
    else:
        label = "Ectomorfo"

    return {
        "endomorphy": endo_val,
        "mesomorphy": meso_val,
        "ectomorphy": ecto_val,
        "classification": label
    }


def calculate_energy_katch_mcardle(
    lean_mass_kg: float, activity_level: str
) -> Dict[str, int]:
    """Calcula BMR y TDEE mediante Katch-McArdle."""
    bmr = 370 + (21.6 * lean_mass_kg)
    
    factors = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "high": 1.725,
        "athlete": 1.9
    }
    factor = factors.get(activity_level, 1.55)
    tdee = bmr * factor
    
    return {
        "bmr_kcal": round(bmr),
        "tdee_kcal": round(tdee)
    }