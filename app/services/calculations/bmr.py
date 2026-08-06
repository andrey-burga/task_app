def calculate_smart_bmr(
    weight_kg: float, 
    height_cm: float = None, 
    age: int = None, 
    is_male: bool = True, 
    body_fat_pct: float = None
) -> float:
    """
    Calcula la Tasa Metabólica Basal (TMB/BMR).
    - Prioriza Katch-McArdle si hay % de grasa válido (solo requiere peso y grasa).
    - Usa Mifflin-St Jeor como respaldo (requiere peso, altura, edad y sexo).
    """
    if weight_kg <= 0:
        raise ValueError("El peso debe ser mayor a cero.")

    # 1. Prioridad: Katch-McArdle (si se dispone de % de grasa válido)
    if body_fat_pct is not None and 3.0 <= body_fat_pct < 90.0:
        lean_mass_kg = weight_kg * (1 - (body_fat_pct / 100))
        return round(370 + (21.6 * lean_mass_kg), 2)
    
    # 2. Respaldo: Mifflin-St Jeor (requiere parámetros adicionales)
    if height_cm is None or age is None:
        raise ValueError("Se requiere altura y edad para calcular el BMR usando Mifflin-St Jeor.")
        
    if height_cm <= 0 or age <= 0:
        raise ValueError("La altura y la edad deben ser valores positivos.")

    # Cálculo Mifflin-St Jeor
    base_bmr = (10 * weight_kg) + (6.25 * height_cm) - (5 * age)
    bmr = (base_bmr + 5) if is_male else (base_bmr - 161)
        
    return round(bmr, 2)