def calculate_bmi(weight_kg: float, height_m: float) -> float:
    """Calcula el Índice de Masa Corporal (IMC)."""
    if weight_kg <= 0:
        raise ValueError("El peso debe ser mayor que cero.")
    if height_m <= 0:
        raise ValueError("La altura debe ser mayor que cero.")
        
    return round(weight_kg / (height_m ** 2), 2)