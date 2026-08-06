import math

def calculate_somatotype(
    weight_kg: float,
    height_cm: float,
    fold_triceps_mm: float,
    fold_subscapular_mm: float,
    fold_supraspinous_mm: float,
    fold_medial_calf_mm: float,
    biepicondylar_humerus_cm: float,
    biepicondylar_femur_cm: float,
    arm_circumference_flexed_cm: float,
    calf_circumference_max_cm: float
) -> dict:
    """
    Calcula el somatotipo exacto usando la ecuación antropométrica de Heath-Carter.
    """
    inputs = [weight_kg, height_cm, fold_triceps_mm, fold_subscapular_mm, 
              fold_supraspinous_mm, fold_medial_calf_mm, biepicondylar_humerus_cm, 
              biepicondylar_femur_cm, arm_circumference_flexed_cm, calf_circumference_max_cm]
    if any(i <= 0 for i in inputs):
        raise ValueError("Todas las mediciones antropométricas deben ser mayores que cero.")

    # 1. ENDOMORFIA
    sum_3_folds = fold_triceps_mm + fold_subscapular_mm + fold_supraspinous_mm
    height_correction = 170.18 / height_cm
    corrected_sum = sum_3_folds * height_correction
    
    endo = -0.7182 + (0.1451 * corrected_sum) - (0.00068 * (corrected_sum ** 2)) + (0.0000014 * (corrected_sum ** 3))
    endo = max(0.1, round(endo, 2))

    # 2. MESOMORFIA
    arm_corrected = max(0.1, arm_circumference_flexed_cm - (fold_triceps_mm / 10))
    calf_corrected = max(0.1, calf_circumference_max_cm - (fold_medial_calf_mm / 10))
    
    meso = (
        (0.858 * biepicondylar_humerus_cm) +
        (0.601 * biepicondylar_femur_cm) +
        (0.188 * arm_corrected) +
        (0.161 * calf_corrected) -
        (0.131 * height_cm) + 4.50
    )
    meso = max(0.1, round(meso, 2))

    # 3. ECTOMORFIA
    hwr = height_cm / (weight_kg ** (1 / 3))
    if hwr >= 40.75:
        ecto = (0.732 * hwr) - 28.58
    elif 38.25 < hwr < 40.75:
        ecto = (0.463 * hwr) - 17.63
    else:
        ecto = 0.1
        
    ecto = max(0.1, round(ecto, 2))

    # 4. CLASIFICACIÓN Y COORDENADAS (Aquí se llama a la función de abajo)
    category = _get_somatotype_category(endo, meso, ecto)

    return {
        "componentes": {
            "endomorfia": endo,
            "mesomorfia": meso,
            "ectomorfia": ecto
        },
        "clasificacion": category,
        "coordenadas_somatocarta": {
            "x": round(ecto - endo, 2),
            "y": round((2 * meso) - (endo + ecto), 2)
        }
    }

# --- ASEGÚRATE DE INCLUIR ESTA FUNCIÓN ABAJO EN EL MISMO ARCHIVO ---
def _get_somatotype_category(endo: float, meso: float, ecto: float) -> str:
    """Determina la categoría exacta comparando las magnitudes de los 3 componentes."""
    max_val = max(endo, meso, ecto)
    diff_limit = 0.5
    
    if abs(endo - meso) < diff_limit and abs(meso - ecto) < diff_limit:
        return "Central (Equilibrado)"
        
    if max_val == endo:
        if meso > ecto and (meso - ecto) > diff_limit:
            return "Endomorfo-Mesomorfo"
        if ecto > meso and (ecto - meso) > diff_limit:
            return "Endomorfo-Ectomorfo"
        return "Endomorfo Balanceado"
        
    elif max_val == meso:
        if endo > ecto and (endo - ecto) > diff_limit:
            return "Mesomorfo-Endomorfo"
        if ecto > endo and (ecto - endo) > diff_limit:
            return "Mesomorfo-Ectomorfo"
        return "Mesomorfo Balanceado"
        
    else: # max_val == ecto
        if endo > meso and (endo - meso) > diff_limit:
            return "Ectomorfo-Endomorfo"
        if meso > endo and (meso - endo) > diff_limit:
            return "Ectomorfo-Mesomorfo"
        return "Ectomorfo Balanceado"
    

