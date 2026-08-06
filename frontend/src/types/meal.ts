// Interfaz que representa los datos del alimento asociado
export interface Food {
  id: number
  name: string
  calories_per_100g?: number // Opcional por si lo manejas en tu bd
  protein_per_100g?: number
  carbs_per_100g?: number
  fats_per_100g?: number
}

// Interfaz principal que mapea exactamente tu modelo de SQLAlchemy (MealEntry)
export interface Meal {
  id: number
  grams: number
  type: "breakfast" | "lunch" | "dinner" | "snack" // Mapeado de meal_type
  created_at: string
  user_id: number
  food_id: number
  
  // Relaciones integradas (unión con el objeto Food)
  foodName: string          // Para facilitar el renderizado directo (meal.foodName)
  caloriesPer100g?: number  // Atributo calculado o traído del backend para el MealItem
  food?: Food               // El objeto completo por si necesitas más detalles de macros
}

export interface MealEntryResponse {
  id: number;
  grams: number;
  meal_type: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  created_at?: string; // Proveniente del modelo base de SQLAlchemy
  user_id?: number;    // Clave foránea del modelo
  user?: {             // Para el panel de admin, inyectamos los datos del dueño
    username: string;
    email: string;
  };
}


// 1. Metas nutricionales diarias del usuario
export interface UserGoalsResponse {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

// 2. Alimento individual consumido dentro de un momento del día
export interface MealEntryResponse {
  id: number;
  grams: number;
  food_name: string;
  meal_type: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

// 3. Resumen de un momento del día (ej: Desayuno) con sus totales y su lista de alimentos
export interface MealTypeSummary {
  total_macros: Record<string, number>; // Representa el {"calories": 350.0, "protein": 25.0}
  foods_consumed: MealEntryResponse[];
}

// 4. LA RESPUESTA GLOBAL DE TU ENDPOINT ESPEJO 🚀
export interface MealsResponse {
  date: string;
  day_total_macros: Record<string, number>; // Totales de todo el día unificado
  user_goals: UserGoalsResponse;
  meals: Record<string, MealTypeSummary>;   // El diccionario mapeado por "breakfast", "lunch", etc.
}