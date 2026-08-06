import { api } from "../../../api/client";
import type { UserProfileResponse } from "../../../types/profile";
import type { MealsResponse } from "../../../types/meal";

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

export const adminService = {
  /**
   * GET /profile/all
   * Obtiene todos los perfiles inscritos en el sistema (Ruta de Administrador).
   */
  getAllProfiles: async (): Promise<UserProfileResponse[]> => {
    const response = await api.get<UserProfileResponse[]>("/profile/all", getAuthHeaders());
    return response.data;
  },

  /**
   * Obtiene el desglose diario de comidas de CUALQUIER usuario usando el endpoint espejo del Admin
   */
  getUserMealsForAdmin: async (userId: number, date: string): Promise<MealsResponse> => {
    const response = await api.get<MealsResponse>("/meals/user-meals", {
      ...getAuthHeaders(),
      params: {
        user_id: userId,
        date: date
      }
    });
    return response.data;
  },

  /**
   * PATCH /{user_id}/status
   * Actualiza el estado de un usuario (activo, inactivo, etc.)
   */
  updateUserStatus: async (userId: number, status: string): Promise<{ message: string; user: unknown }> => {
    // 1. Pasamos el userId en la URL del endpoint
    // 2. Enviamos el objeto con el campo 'status' como body (coincidiendo con UserStatusUpdate de FastAPI)
    // 3. Pasamos los headers de autenticación como tercer argumento
    const response = await api.patch<{ message: string; user: unknown }>(
      `/users/${userId}/status`, 
      { status: status }, 
      getAuthHeaders()
    );
    
    console.log(response.data);
    return response.data;
  }
};