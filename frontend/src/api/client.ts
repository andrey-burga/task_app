import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "";

export const api = axios.create({
  baseURL: API_URL,
});

export interface PlanUpgradeErrorPayload {
  detail: string;
  code: "PLAN_UPGRADE_REQUIRED";
  requiredPlan: "pro" | "clinical";
  feature?: string;
}

export function parsePlanUpgradeError(error: unknown): PlanUpgradeErrorPayload | null {
  const errObj = error as {
    response?: { status?: number; data?: Record<string, unknown> };
  };
  const data = errObj?.response?.data;
  if (
    data &&
    typeof data === "object" &&
    data.code === "PLAN_UPGRADE_REQUIRED"
  ) {
    return {
      detail:
        typeof data.detail === "string" && data.detail.trim()
          ? data.detail
          : "Esta función requiere mejorar tu plan.",
      code: "PLAN_UPGRADE_REQUIRED",
      requiredPlan: data.requiredPlan === "clinical" ? "clinical" : "pro",
      feature: typeof data.feature === "string" ? data.feature : undefined,
    };
  }
  return null;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  const errObj = error as {
    response?: { data?: { detail?: unknown; message?: unknown } };
    message?: string;
  };
  const detail = errObj?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  const msg = errObj?.response?.data?.message;
  if (typeof msg === "string" && msg.trim()) {
    return msg;
  }
  return fallback;
}

/**
 * Función auxiliar para obtener las cabeceras con el Token JWT de forma dinámica.
 */
export const getAuthHeaders = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  };
};

// 1. INTERCEPTOR DE PETICIÓN (Request): Sigue igual, inyecta el token si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. INTERCEPTOR DE RESPUESTA (Response): Aquí ocurre la magia estilo Instagram/TikTok
api.interceptors.response.use(
  (response) => response, // Si la petición fue exitosa, pasa directo.
  async (error) => {
    const originalRequest = error.config;

    const reqUrl = String(originalRequest?.url || "");
    const isAuthEndpoint =
      reqUrl.includes("/auth/login") ||
      reqUrl.includes("/auth/register") ||
      reqUrl.includes("/auth/refresh");

    if (error.response && error.response.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true; // Marcamos la petición para evitar bucles infinitos

      try {
        const refreshToken = localStorage.getItem("refresh_token");

        if (!refreshToken) {
          throw new Error("No hay refresh token");
        }

        // Enviamos el token al endpoint del backend
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refresh_token: refreshToken, // Coincide con tu BaseModel de FastAPI
        });

        // 1. Solo extraemos el access_token (tu backend no genera un nuevo refresh aquí, y está bien)
        const { access_token } = response.data;

        if (!access_token) {
          throw new Error("El servidor no devolvió un access token válido");
        }

        // 2. Guardamos el nuevo token de acceso rápido
        localStorage.setItem("access_token", access_token);

        // 3. Actualizamos la cabecera de la petición original
        originalRequest.headers.Authorization = `Bearer ${access_token}`;

        // 4. Reintentamos la petición original
        return api(originalRequest);

      } catch (refreshError) {
        // Si el backend responde con error (ej. 401 o 422), imprimimos el error real en la consola antes de sacar al usuario
        console.error("Error detallado en la renovación:", refreshError);

        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    // Si es cualquier otro error (404, 500, etc.), lo dejamos pasar normalmente
    return Promise.reject(error);
  }
);