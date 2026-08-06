from app.services.calculations.bmr import calculate_smart_bmr
from app.services.calculations.tdee import calculate_tdee

def adjust_for_goal(calories, goal):
    if goal == "maintenance":
        return calories
    if goal == "fat_loss":
        return calories - 500
    if goal == "muscle_gain":
        return calories + 300
    if goal == "recomposition":
        return calories - 200
    return calories 

def calculate_macros(calories, weight):
    # Asumiendo peso en kg. Multiplicamos por 2.2 para pasarlo a libras si se busca esa métrica.
    protein = weight * 2.2
    fats = weight * 0.8
    
    protein_calories = protein * 4
    fat_calories = fats * 9
    
    remaining_calories = calories - protein_calories - fat_calories
    carbs = remaining_calories / 4
    
    return protein, fats, carbs

def generate_goals(profile):
    """
    Recibe un diccionario 'profile' con los datos del usuario 
    y retorna su plan calórico y de macros.
    """
    # Convertimos el string de sexo ('male'/'female' o similar) a un booleano para is_male
    is_male_bool = profile["sex"].lower() in ["male", "m", "masculino", "hombre", "true"]

    # 1. Calcular BMR adaptando los nombres de las variables
    bmr = calculate_smart_bmr(
        weight_kg=profile["weight"], 
        height_cm=profile["height"], 
        age=profile["age"], 
        is_male=is_male_bool,
        body_fat_pct=profile.get("body_fat_pct") # Por si acaso lo tienes opcional
    )
    
    # 2. Calcular TDEE (Gasto energético total)
    tdee = calculate_tdee(bmr, profile["activity_level"])
    
    # 3. Ajustar calorías según el objetivo
    target_calories = adjust_for_goal(tdee, profile["goal"])
    
    # 4. Calcular Macros
    protein, fats, carbs = calculate_macros(target_calories, profile["weight"])
    
    # 5. Retornar el diccionario con los resultados redondeados
    return {
        "calories_goal": round(target_calories),
        "protein_goal": round(protein),
        "carbs_goal": round(carbs),
        "fats_goal": round(fats)
    }