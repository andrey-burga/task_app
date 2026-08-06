def calculate_target_weight(weight_kg: float, current_fat_pct: float, target_fat_pct: float, is_male: bool = True) -> float:
    """
    Calcula el peso objetivo real de forma científica.
    Mantiene la masa magra actual y proyecta el peso según el % de grasa deseado,
    validando límites fisiológicos seguros.
    """
    if weight_kg <= 0:
        raise ValueError("El peso actual debe ser mayor que cero.")
    if not (1.0 <= current_fat_pct < 90.0):
        raise ValueError("El porcentaje de grasa actual debe estar entre 1 y 90.")
        
    # Límites fisiológicos realistas de grasa corporal
    min_fat = 3.0 if is_male else 10.0
    if not (min_fat <= target_fat_pct <= 50.0):
        raise ValueError(f"El porcentaje de grasa objetivo debe estar entre {min_fat}% y 50% por razones de salud.")
        
    # 1. Calcular masa magra actual
    lean_mass_kg = weight_kg * (1 - (current_fat_pct / 100))
    
    # 2. Proyección del peso objetivo manteniendo la masa magra constante
    target_weight = lean_mass_kg / (1 - (target_fat_pct / 100))
    
    return round(target_weight, 2)