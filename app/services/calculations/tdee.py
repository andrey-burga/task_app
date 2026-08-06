def calculate_tdee(bmr: float, activity_level: str) -> float:
    """Calcula el TDEE multiplicando el BMR por el factor de actividad estándar."""
    if bmr <= 0:
        raise ValueError("El BMR debe ser un número mayor que cero.")
        
    factors = {
        "sedentario": 1.2,       # Poco o nada de ejercicio
        "ligero": 1.375,         # Ejercicio ligero 1-3 días/semana
        "moderate": 1.55,        # Ejercicio moderado 3-5 días/semana
        "activo": 1.725,         # Ejercicio duro 6-7 días/semana
        "muy_activo": 1.9        # Ejercicio diario muy duro o trabajo físico
    }
    
    # Sanitizar la entrada eliminando espacios extras
    clean_level = activity_level.strip().lower()
    
    if clean_level not in factors:
        valid_options = ", ".join(factors.keys())
        raise ValueError(f"Nivel de actividad inválido. Opciones válidas: {valid_options}")
        
    return round(bmr * factors[clean_level], 2)