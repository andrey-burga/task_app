# app/services/calculations/report_generator.py

from .bmi import calculate_bmi
from .body_fat import calculate_body_fat_by_navy, density_to_body_fat_siri
from .body_density import calculate_density_jack_pollock_7
from .bmr import calculate_smart_bmr
from .tdee import calculate_tdee
from .ffmi import calculate_ffmi
from .ideal_weight import calculate_target_weight
from .somatotype import calculate_somatotype  # Usando tu función real de 10 parámetros

def generate_full_fitness_report(
    weight_kg: float, 
    height_cm: float, 
    age: int, 
    is_male: bool,
    activity_level: str,
    skinfolds_dict: dict = None,
    perimeters_dict: dict = None,
    breadths_dict: dict = None
) -> dict:
    """
    Orquesta de forma segura todos los submódulos de cálculo 
    manejando fallbacks si faltan datos antropométricos.
    """
    height_m = height_cm / 100.0
    results = {}

    # 1. IMC
    results["bmi"] = calculate_bmi(weight_kg, height_m)
    
    # 2. Porcentaje de Grasa (Estrategia de Fallback)
    body_fat_pct = None
    if skinfolds_dict:
        try:
            density = calculate_density_jack_pollock_7(
                age=age, is_male=is_male,
                chest=skinfolds_dict.get("chest", 12.0),
                axilla=skinfolds_dict.get("axilla", 10.0),
                triceps=skinfolds_dict["triceps"],
                subscapular=skinfolds_dict["subscapular"],
                suprailiac=skinfolds_dict["suprailiac"],
                abdomen=skinfolds_dict["abdominal"],
                thigh=skinfolds_dict["thigh"]
            )
            body_fat_pct = density_to_body_fat_siri(density)
        except ValueError:
            pass
            
    if body_fat_pct is None and perimeters_dict:
        try:
            body_fat_pct = calculate_body_fat_by_navy(
                waist_cm=perimeters_dict["waist"],
                neck_cm=perimeters_dict["neck"],
                height_cm=height_cm,
                hip_cm=perimeters_dict.get("hip") if not is_male else None,
                is_male=is_male
            )
        except ValueError:
            pass
    
    # 3. Métricas avanzadas dependientes del % de grasa
    if body_fat_pct is not None:
        results["body_fat_percentage"] = body_fat_pct
        
        # FFMI
        ffmi_data = calculate_ffmi(weight_kg, height_m, body_fat_pct)
        results["ffmi"] = ffmi_data["ffmi"]
        results["lean_mass"] = ffmi_data["lean_mass_kg"]
        results["fat_mass"] = round(weight_kg - ffmi_data["lean_mass_kg"], 2)
        
        # Peso Ideal
        target_fat = 12.0 if is_male else 22.0
        results["ideal_weight"] = calculate_target_weight(
            weight_kg=weight_kg, 
            current_fat_pct=body_fat_pct, 
            target_fat_pct=target_fat, 
            is_male=is_male
        )
        
        # BMR & TDEE (Pasando todos los parámetros requeridos para máxima flexibilidad)
        bmr_kcal = calculate_smart_bmr(
            weight_kg=weight_kg, 
            height_cm=height_cm, 
            age=age, 
            is_male=is_male, 
            body_fat_pct=body_fat_pct
        )
        results["bmr"] = bmr_kcal
        results["tdee"] = calculate_tdee(bmr_kcal, activity_level)

    # 4. Somatotipo (Requiere estructura ISAK completa)
    if skinfolds_dict and perimeters_dict and breadths_dict:
        try:
            humerus = breadths_dict.get("humerus", breadths_dict.get("bistyloid"))
            somato_data = calculate_somatotype(
                weight_kg=weight_kg, height_cm=height_cm,
                fold_triceps_mm=skinfolds_dict["triceps"],
                fold_subscapular_mm=skinfolds_dict["subscapular"],
                fold_supraspinous_mm=skinfolds_dict["suprailiac"],
                fold_medial_calf_mm=skinfolds_dict["calf"],
                biepicondylar_humerus_cm=humerus,
                biepicondylar_femur_cm=breadths_dict["femur"],
                arm_circumference_flexed_cm=perimeters_dict["arm_flexed"],
                calf_circumference_max_cm=perimeters_dict["calf"]
            )
            results["somatotype"] = somato_data["clasificacion"]
        except Exception:
            results["somatotype"] = None

    return results