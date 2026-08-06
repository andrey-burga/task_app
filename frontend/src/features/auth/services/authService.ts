import { api } from "../../../api/client"

export async function login(
  username: string,
  password: string
) {
  const formData = new URLSearchParams()
  formData.append("username", username)
  formData.append("password", password)

  const response = await api.post("/auth/login", formData)

  // 1. Extraemos ambos tokens de la respuesta del backend
  const { access_token, refresh_token } = response.data

  // 2. Guardamos AMBOS en el localStorage
  localStorage.setItem("access_token", access_token)
  
  if (refresh_token) {
    localStorage.setItem("refresh_token", refresh_token)
  }

  return response.data
}