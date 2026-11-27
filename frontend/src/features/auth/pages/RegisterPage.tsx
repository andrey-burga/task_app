import { useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../api/client";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (trimmedUsername.length < 3) {
      setError("El nombre de usuario debe tener al menos 3 caracteres.");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (!acceptedLegal) {
      setError(
        "Debes aceptar los Términos y Condiciones y la Política de Tratamiento de Datos para continuar."
      );
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        username: trimmedUsername,
        email: trimmedEmail,
        password,
      });

      await login(trimmedEmail, password);
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { detail?: string } } };
      setError(
        errorObj.response?.data?.detail ||
          "No se pudo completar el registro. El correo o usuario ya pueden estar en uso."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="text-center mb-6">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3 border border-emerald-200">
            <UserPlus className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Kawsay
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Crea tu cuenta</h1>
          <p className="text-sm text-slate-600 mt-1">
            Organiza tareas, nutrición ISAK y finanzas desde un solo lugar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg font-medium">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-username"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Nombre de usuario
            </label>
            <input
              id="register-username"
              type="text"
              autoComplete="username"
              className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              placeholder="Ej: ana_garcia"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-email"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Correo electrónico
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-password"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Contraseña
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-confirm"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Confirmar contraseña
            </label>
            <input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              placeholder="Repite tu contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acceptedLegal}
              onChange={(e) => setAcceptedLegal(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
              required
            />
            <span>
              Acepto los{" "}
              <Link to="/terminos" className="text-emerald-700 font-semibold hover:underline">
                Términos y condiciones
              </Link>
              , autorizo el tratamiento de mis datos nutricionales y financieros según la{" "}
              <Link to="/privacidad" className="text-emerald-700 font-semibold hover:underline">
                Política de privacidad
              </Link>{" "}
              y conozco el{" "}
              <Link to="/cookies" className="text-emerald-700 font-semibold hover:underline">
                Aviso de cookies
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold h-11 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm whitespace-nowrap"
          >
            {loading ? "Creando cuenta..." : "Crear cuenta y continuar"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-2 text-center text-sm text-slate-600">
          <p>
            ¿Ya tienes una cuenta?{" "}
            <Link to="/login" className="text-emerald-700 font-semibold hover:underline">
              Inicia sesión o prueba la demo
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}