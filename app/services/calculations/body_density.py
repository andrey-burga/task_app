def calculate_density_jack_pollock_7(
    age: int, 
    is_male: bool,
    chest: float, axilla: float, triceps: float, subscapular: float,
    suprailiac: float, abdomen: float, thigh: float
) -> float:
    """
    Calcula la densidad corporal con la fórmula de Jackson & Pollock de 7 pliegues.
    Los pliegues deben ingresarse en milímetros (mm).
    """
    # 1. Validaciones de seguridad biológica
    if age <= 0 or age > 120:
        raise ValueError("La edad debe ser un número realista entre 1 y 120 años.")
        
    pliegues = [chest, axilla, triceps, subscapular, suprailiac, abdomen, thigh]
    if any(p < 0 for p in pliegues):
        raise ValueError("Los pliegues cutáneos no pueden ser valores negativos.")

    sum_7 = sum(pliegues)
    
    # Evitar sumatorias en cero que arruinen la coherencia del cálculo
    if sum_7 == 0:
        raise ValueError("La suma de los pliegues debe ser mayor a cero.")

    # 2. Aplicación de las ecuaciones de Jackson & Pollock
    if is_male:
        density = 1.112 - (0.00043499 * sum_7) + (0.00000055 * (sum_7 ** 2)) - (0.00028826 * age)
    else:
        # Ecuación de Jackson, Pollock & Ward (1980)
        density = 1.097 - (0.00046971 * sum_7) + (0.00000056 * (sum_7 ** 2)) - (0.00012828 * age)
        
    # La densidad humana viable siempre oscila entre ~1.01 y ~1.10 g/mL
    return round(density, 5)