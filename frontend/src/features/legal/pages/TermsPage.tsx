import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";

const SECTIONS = [
  {
    number: "01",
    title: "Objeto y aceptación del servicio",
    paragraphs: [
      "Kawsay es una plataforma digital integral diseñada para ayudar a personas, atletas y profesionales de la nutrición a organizar su enfoque diario, registrar su alimentación, dar seguimiento a evaluaciones antropométricas bajo metodología ISAK y visualizar sus finanzas personales.",
      "Al crear una cuenta, acceder a la demostración interactiva o utilizar cualquiera de nuestras herramientas, aceptas quedar sujeto a estos Términos y Condiciones de Uso y a nuestra Política de Tratamiento de Datos Personales.",
    ],
  },
  {
    number: "02",
    title: "Uso de cuentas personales, clínicas y demostración",
    paragraphs: [
      "Cada usuario es responsable de mantener la confidencialidad de sus credenciales de acceso y de la veracidad de la información que registra en su espacio de trabajo.",
      "Las cuentas de demostración pública operan en modalidad de solo lectura para proteger la integridad de los ejemplos clínicos y permitir que nuevos visitantes evalúen la plataforma de forma segura. Para guardar tus propios datos, debes registrarte gratuitamente.",
    ],
  },
  {
    number: "03",
    title: "Alcance informativo y clínico",
    paragraphs: [
      "Las metas calóricas, distribuciones de macronutrientes, cálculos antropométricos Heath-Carter y sugerencias generadas por el Copiloto IA constituyen herramientas de apoyo orientativas.",
      "Kawsay no sustituye el diagnóstico, prescripción médica ni evaluación presencial de un profesional de la salud debidamente habilitado. Ante cualquier condición médica particular, consulta directamente con tu especialista.",
    ],
  },
  {
    number: "04",
    title: "Uso aceptable y propiedad intelectual",
    paragraphs: [
      "Queda prohibido intentar vulnerar la seguridad del servicio, eludir controles de acceso entre pacientes y profesionales, automatizar extracciones masivas o utilizar la plataforma para fines ilícitos.",
      "La marca Kawsay, su diseño visual, sus flujos clínicos, informes PDF y código pertenecen a sus titulares, mientras que tú conservas en todo momento la titularidad plena sobre los registros personales que ingresas.",
    ],
  },
  {
    number: "05",
    title: "Disponibilidad, cancelación y modificaciones",
    paragraphs: [
      "Trabajamos para mantener la continuidad y respaldo seguro de tu información; sin embargo, podemos realizar mantenimientos programados o mejoras funcionales notificadas oportunamente.",
      "Puedes exportar tu historial en cualquier momento desde tu perfil o solicitar el cierre definitivo de tu cuenta. Nos reservamos el derecho de actualizar estos términos cuando evolucionen las capacidades del servicio.",
    ],
  },
];

export default function TermsPage() {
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
            <FileText className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Marco Legal · Kawsay
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Términos y condiciones de uso
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Última actualización: noviembre de 2026. Este documento regula el acceso y uso de la
            plataforma Kawsay en sus modalidades personal y clínica.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100">
        {SECTIONS.map((sec) => (
          <section key={sec.number} className="p-6 sm:p-8 space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                {sec.number}.
              </span>
              <h2 className="text-lg font-bold text-slate-900">{sec.title}</h2>
            </div>
            <div className="space-y-2.5 pl-0 sm:pl-7">
              {sec.paragraphs.map((p) => (
                <p key={p} className="text-sm text-slate-600 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold">¿Tienes dudas sobre el tratamiento de tus datos?</h3>
          <p className="text-xs text-slate-300">
            Consulta también nuestra Política de Privacidad y el Aviso de Cookies.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/privacidad"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Ver Privacidad
          </Link>
          <Link
            to="/cookies"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Ver Cookies
          </Link>
        </div>
      </div>
    </div>
  );
}
