import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { getMe } from "../features/auth/services/userService"
import { login as loginService } from "../features/auth/services/authService"
import { getUserProfile } from "../features/profile/services/profileService"
import type { UserPlan, UserPlanStatus } from "../types/profile"

export interface User {
  id: string | number
  email: string
  username?: string
  name?: string
  avatar_url?: string
  role?: string
  isNutritionist?: boolean
  plan?: UserPlan
  plan_status?: UserPlanStatus
  plan_expires_at?: string | null
  [key: string]: unknown
}

// eslint-disable-next-line react-refresh/only-export-components
export function getEffectiveUserPlan(user: User | null | undefined): UserPlan {
  if (!user) return "free"
  if (user.role === "admin") return "clinical"
  const rawPlan = user.plan
  if (rawPlan !== "pro" && rawPlan !== "clinical") return "free"
  if (user.plan_status === "expired") return "free"
  if (user.plan_expires_at) {
    const expiresMs = Date.parse(user.plan_expires_at)
    if (Number.isFinite(expiresMs) && expiresMs <= Date.now()) {
      return "free"
    }
  }
  return rawPlan
}

interface AuthContextType {
  user: User | null
  setUser: React.Dispatch<React.SetStateAction<User | null>>
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<User | null>
  checkProfileAndNavigate: (currentUser: User) => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  const checkProfileAndNavigate = async (currentUser: User): Promise<void> => {
    const isAdmin = currentUser.role === "admin"
    const isNutritionist = currentUser.role === "nutritionist" || currentUser.isNutritionist

    if (isAdmin) {
      navigate("/admin")
      return
    }

    if (isNutritionist) {
      navigate("/nutritionist/dashboard")
      return
    }

    try {
      await getUserProfile()
    } catch (err: unknown) {
      const error = err as { response?: { status?: number }; status?: number }

      if (error.response?.status === 404 || error.status === 404) {
        navigate("/profile-setup")
        return
      }
    }

    navigate("/dashboard")
  }

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const token = localStorage.getItem("access_token")
    if (!token) return null
    try {
      const me = await getMe()
      setUser(me)
      return me
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem("access_token")
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const me = await getMe()
        setUser(me)
      } catch (err) {
        console.error("Error al auto-loguear el usuario:", err)
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    loadUser()
  }, [])

  const login = async (email: string, password: string): Promise<void> => {
    await loginService(email, password)
    const me = await getMe()
    setUser(me)
    await checkProfileAndNavigate(me)
  }

  const logout = (): void => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    setUser(null)
    navigate("/login")
  }

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, logout, refreshUser, checkProfileAndNavigate }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider")
  }
  return context
}