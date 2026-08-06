import type { UserResponse } from "./profile";


export interface AdminMeal {
  id: string;
  user_name: string; // Nombre del usuario que la consumió para que el admin sepa quién es
  name: string;      // Nombre del alimento (ej. "Pechuga de pollo con arroz")
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  date: string;
}

export interface DashboardStatsResponse {
  total_clients: number;
  total_nutritionists: number;
  active_logs_today: number;
  avg_calories_tracked: number;
  recent_registrations: UserResponse[];
}