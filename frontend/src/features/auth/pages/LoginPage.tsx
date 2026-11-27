import { useState } from "react";
import { Link } from "react-router-dom";
import { LogIn, Sparkles } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

const DEMO_ACCOUNTS = [
  {
    label: "Uso Personal & Atletas",
    email: "cliente@kawsay.app",
    role: "Nutrición, Enfoque y Finanzas",
  },
  {
    label: "Nutricionistas & Clínicas",
    email: "nutri@kawsay.app",
    role: "Evaluación ISAK y Pacientes",
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  async function executeLogin(targetEmail: string, targetPassword: string) {
    setError(null);
    setLoading(true);
    try {
      await login(targetEmail.trim(), targetPassword);
    } catch {
      setError("Credenciales incorrectas o error al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await executeLogin(email, password);
  }

  async function handleDemoLogin(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("123456");
    await executeLogin(demoEmail, "123456");
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] flex justify-center items-center bg-slate-50/70 px-4 py-12">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-slate-200/80">
        <div className="text-center mb-6">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3 border border-emerald-200/80">
            <LogIn className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Kawsay
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Inicia sesión</h1>
          <p className="text-sm text-slate-600 mt-1">
            Accede a tu espacio personal o a tu consultorio nutricional.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl font-medium">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-email"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Correo electrónico
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold h-11 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm whitespace-nowrap"
          >
            {loading ? "Iniciando sesión..." : "Entrar a mi cuenta"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Prueba guiada en 1 clic</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400">Solo lectura</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DEMO_ACCOUNTS.map((demo) => (
              <button
                key={demo.email}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin(demo.email)}
                className="flex flex-col items-start p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition cursor-pointer disabled:opacity-50"
              >
                <span className="text-xs font-semibold text-slate-900 leading-tight">
                  {demo.label}
                </span>
                <span className="text-[11px] text-slate-500 mt-1 leading-snug">{demo.role}</span>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-2.5 leading-relaxed">
            Las cuentas demo permiten explorar la plataforma y el Copiloto IA al instante. Para
            guardar tus propios cambios,{" "}
            <Link to="/register" className="text-emerald-700 font-semibold hover:underline">
              crea tu cuenta gratis
            </Link>
            .
          </p>
        </div>

        <p className="text-sm text-center text-slate-600 mt-5">
          ¿Aún no tienes cuenta?{" "}
          <Link to="/register" className="text-emerald-700 font-semibold hover:underline">
            Regístrate gratis
          </Link>
        </p>
      </div>
    </div>
  );
}