import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../../../context/AuthContext"
import axios from "axios"

export default function RegisterPage() {
    const [username, setUsername] = useState("") // 👈 Nuevo estado para el username
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)


    const { login } = useAuth()

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)

        if (password !== confirmPassword) {
            setError("Las contraseñas no coinciden.")
            return;
        }

        if (password.length < 6) {
            setError("La contraseña debe tener al menos 6 caracteres.")
            return;
        }

        setLoading(true)

        try {
            // 2. Enviamos los TRES campos requeridos por tu RegisterUser de Pydantic
            await axios.post("http://localhost:8000/auth/register", {
                username: username, // 👈 Enviado con éxito
                email: email,
                password: password
            })

            // 3. Auto-login (Por lo general el login se hace con email/password o username/password)
            // Asegúrate de que tu función 'login' del contexto acepte las credenciales correctas
            await login(email, password)

        } catch (err: any) {
            console.error(err)
            setError(
                err.response?.data?.detail ||
                "Hubo un error al registrar tu cuenta. El email o username podrían estar en uso."
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex justify-center items-center bg-gray-50 px-4">
            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 w-full max-w-sm bg-white p-8 rounded-2xl shadow-sm border border-gray-100"
            >
                <div className="text-center mb-2">
                    <h2 className="text-2xl font-bold text-gray-800">Crea tu cuenta</h2>
                    <p className="text-sm text-gray-500 mt-1">Regístrate para empezar a trackear tus metas</p>
                </div>

                {error && (
                    <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg font-medium">
                        {error}
                    </div>
                )}

                {/* 👆 NUEVO INPUT: Username */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Nombre de Usuario</label>
                    <input
                        type="text"
                        className="border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        placeholder="Ej: juan123"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                {/* Input Email */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</label>
                    <input
                        type="email"
                        className="border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        placeholder="correo@ejemplo.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                {/* Input Contraseña */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Contraseña</label>
                    <input
                        type="password"
                        className="border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {/* Input Confirmar Contraseña */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Confirmar Contraseña</label>
                    <input
                        type="password"
                        className="border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium p-2.5 rounded-lg transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? "Creando cuenta..." : "Registrarse"}
                </button>

                <p className="text-sm text-center text-gray-600 mt-2">
                    ¿Ya tienes una cuenta?{" "}
                    <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                        Inicia sesión
                    </Link>
                </p>
            </form>
        </div>
    )
}