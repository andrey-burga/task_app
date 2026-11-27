import { Link } from "react-router-dom";
import { ArrowLeft, Cookie } from "lucide-react";

const COOKIE_CATEGORIES = [
  {
    name: "Cookies y almacenamiento estrictamente necesarios",
    purpose:
      "Mantienen tu sesión iniciada de forma segura entre pantallas, permiten renovar credenciales activas sin interrumpir tu trabajo y protegen cada solicitud autenticada.",
    duration: "Durante la sesión activa o hasta que cierres sesión.",
    required: "Esencial para operar",
  },
  {
    name: "Preferencias de interfaz y experiencia",
    purpose:
      "Recuerdan ajustes locales de comodidad como el estado expandido o contraído de la barra lateral o la fecha seleccionada dentro de tu diario nutricional.",
    duration: "Persistente en tu navegador hasta que decidas borrarlo.",
    required: "Funcional",
  },
  {
    name: "Sin rastreadores publicitarios de terceros",
    purpose:
      "Kawsay no utiliza cookies de segmentación comercial ni comparte tu historial de comidas, medidas corporales o movimientos financieros con redes publicitarias.",
    duration: "No aplica.",
    required: "Desactivado por diseño",
  },
];

export default function CookiesPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 sm:py-12 px-2 sm:px-0 space-y-8">
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al inicio</span>
        </Link>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-700">
            <Cookie className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Transparencia Técnica · Kawsay
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Aviso y política de cookies
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            En Kawsay utilizamos almacenamiento local y cookies técnicas mínimas indispensables para
            que tu sesión, tus cálculos y tu navegación funcionen con fluidez y seguridad.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {COOKIE_CATEGORIES.map((item) => (
          <article
            key={item.name}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">{item.name}</h2>
              <span className="text-xs font-semibold text-emerald-700">{item.required}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{item.purpose}</p>
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              <strong className="text-slate-700">Vigencia:</strong> {item.duration}
            </p>
          </article>
        ))}
      </div>

      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-3">
        <h2 className="text-lg font-bold text-slate-900">¿Cómo gestionar o limpiar cookies?</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Puedes bloquear o eliminar las cookies y el almacenamiento local en cualquier momento desde
          la configuración de privacidad de tu navegador. Ten en cuenta que, si eliminas los datos
          de sesión esenciales, deberás iniciar sesión nuevamente para acceder a tu cuenta.
        </p>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold">
          <Link to="/privacidad" className="text-emerald-700 hover:underline">
            Leer Política de Tratamiento de Datos
          </Link>
          <Link to="/terminos" className="text-slate-700 hover:underline">
            Leer Términos y Condiciones
          </Link>
        </div>
      </section>
    </div>
  );
}
