import { api } from "../../../api/client";

// 2. Interfaz para lo que el Frontend ENVIARÁ al crear/actualizar el perfil
export interface UserProfileCreate {
  age: number;
  weight: number;
  height: number;
  sex: "male" | "female" | string;
  activity_level: "sedentary" | "light" | "moderate" | "active" | "very_active" | string;
  goal: "maintenance" | "fat_loss" | "muscle_gain" | "recomposition" | string;
}

// 3. Interfaz para lo que el Backend RETORNARÁ (Incluye las metas calculadas e IDs)
export interface UserProfileResponse extends UserProfileCreate {
  id: number;
  user_id: number;
  calories_goal: number;
  protein_goal: number;
  carbs_goal: number;
  fats_goal: number;
}

/**
 * Función auxiliar para obtener las cabeceras con el Token JWT de forma dinámica.
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  };
};

/**
 * GET /profile/
 * Obtiene el perfil del usuario autenticado actual.
 */
export async function getUserProfile(): Promise<UserProfileResponse> {
  // Ajusta "/profile" dependiendo de cómo maneje las rutas tu instancia 'api'
  const response = await api.get<UserProfileResponse>("/profile/", getAuthHeaders());
  return response.data;
}

/**
 * POST /profile/
 * Crea un nuevo perfil o actualiza uno existente.
 */
export async function saveUserProfile(
  profileData: UserProfileCreate
): Promise<UserProfileResponse> {
  // Cambiado 'axios.post' por 'api.post' para mantener la consistencia
  const response = await api.post<UserProfileResponse>("/profile/", profileData, getAuthHeaders());
  return response.data;
}