import math

def density_to_body_fat_siri(density: float) -> float:
    """
    Ecuación de Siri para convertir densidad corporal en % de grasa.
    La densidad humana normal oscila estrictamente entre 1.01 y 1.10 g/mL.
    """
    # CORREGIDO: Sintaxis limpia y cerrada para la validación de rango
    if not (0.90 <= density <= 1.20): 
        raise ValueError(f"Densidad corporal fuera de rango fisiológico ({density}). Debe estar cerca de 1.01 - 1.10.")
        
    bf_pct = ((4.95 / density) - 4.50) * 100
    
    # Acotar por seguridad matemática
    return round(max(0.0, bf_pct), 2)


def calculate_body_fat_by_navy(
    waist_cm: float, 
    neck_cm: float, 
    height_cm: float, 
    hip_cm: float = None, 
    is_male: bool = True
) -> float:
    """Calcula el % de grasa usando el método de circunferencias de la Marina de EE.UU."""
    
    if height_cm <= 0 or waist_cm <= 0 or neck_cm <= 0:
        raise ValueError("Las medidas corporales deben ser mayores que cero.")

    if is_male:
        if waist_cm <= neck_cm:
            raise ValueError("El perímetro de la cintura debe ser mayor que el del cuello.")
        
        density_pred = (1.0324 
                        - 0.19077 * math.log10(waist_cm - neck_cm) 
                        + 0.15456 * math.log10(height_cm))
    else:
        if not hip_cm or hip_cm <= 0:
            raise ValueError("Se requiere una medida válida de la cadera para mujeres.")
        if (waist_cm + hip_cm) <= neck_cm:
            raise ValueError("La suma de cintura y cadera debe ser mayor que el perímetro del cuello.")
            
        density_pred = (1.29579 
                        - 0.35004 * math.log10(waist_cm + hip_cm - neck_cm) 
                        + 0.22100 * math.log10(height_cm))

    bf_pct = (495 / density_pred) - 450
    return round(max(0.0, bf_pct), 2)