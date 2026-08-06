import { api } from "../../../api/client";

// 1. Definimos la estructura exacta que responde tu backend
export interface ApiStats {
  current_streak: number;
  // Añade aquí otros campos que devuelva tu endpoint /stats si los necesitas, por ejemplo:
  // total_completed_ever?: number;
}

export const getStats = async (): Promise<ApiStats> => {
  const response = await api.get<ApiStats>("/stats/");
  return response.data;
};