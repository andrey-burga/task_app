def calculate_ffmi(weight_kg: float, height_m: float, body_fat_pct: float) -> dict:
    """
    Calcula el FFMI (Índice de Masa Libre de Grasa) y el FFMI ajustado 
    según la ecuación de Kouri et al. (normalizado a una altura de 1.80m).
    """
    # 1. Validaciones preventivas
    if weight_kg <= 0 or height_m <= 0:
        raise ValueError("El peso y la altura deben ser mayores que cero.")
    if not (0 <= body_fat_pct < 100):
        raise ValueError("El porcentaje de grasa debe estar entre 0 y menos de 100.")
        
    # 2. Cálculos metabólicos
    lean_mass_kg = weight_kg * (1 - (body_fat_pct / 100))
    ffmi = lean_mass_kg / (height_m ** 2)
    
    # Ajuste de Kouri para normalizar a una altura de 1.80m
    ffmi_adjusted = ffmi + 6.1 * (1.80 - height_m)
    
    return {
        "lean_mass_kg": round(lean_mass_kg, 2),
        "ffmi": round(ffmi, 2),
        "ffmi_adjusted": round(ffmi_adjusted, 2)
    }