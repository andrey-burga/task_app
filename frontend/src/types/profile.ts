export interface UserProfile {
  id: number;
  user_id: number;
  age: number;
  sex: 'male' | 'female' | string;
  height: number;
  weight: number;
  activity_level: string;
  goal: string;
  calories_goal: number;
  protein_goal: number;
  carbs_goal: number;
  fats_goal: number;
}

// Este tipo representa la unión (JOIN) de tus dos tablas de la BD
export interface AdminUserRow {
  id: number;              // user_id
  username: string;        // de la tabla users
  email: string;           // de la tabla users
  role: string;            // de la tabla users
  status: 'active' | 'inactive'; // Para simular el encendido/apagado
  profile?: UserProfile;   // Los datos físicos opcionales vinculados
}



export type UserPlan = 'free' | 'pro' | 'clinical';
export type UserPlanStatus = 'active' | 'trialing' | 'expired';

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: 'client' | 'nutritionist' | 'admin' | string;
  avatar_url: string | null;
  status?: 'active' | 'inactive'; // Para el apagado lógico que manejaremos en el front
  plan?: UserPlan;
  plan_status?: UserPlanStatus;
  plan_expires_at?: string | null;
}

export interface UserProfileResponse {
  id: number;
  age: number;
  weight: number; // float en Python
  height: number; // float en Python
  sex: 'male' | 'female' | string;
  activity_level: 'sedentary' | 'moderate' | 'active' | string;
  goal: 'fat_loss' | 'maintenance' | 'muscle_gain' | string;
  calories_goal: number;
  protein_goal: number;
  carbs_goal: number;
  fats_goal: number;
  user_id: number;
  user: UserResponse; // 👈 Tu objeto anidado real
}