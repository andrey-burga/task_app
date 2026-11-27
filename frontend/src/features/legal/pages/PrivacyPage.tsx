import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const PRIVACY_PILLARS = [
  {
    number: "01",
    title: "Datos que recopilamos y finalidad legítima",
    body: [
      "Recopilamos únicamente la información necesaria para brindarte el servicio: datos básicos de cuenta (nombre de usuario, correo electrónico y contraseña cifrada), perfil nutricional (edad, sexo biológico, peso, estatura, nivel de actividad y objetivo), registros de alimentación, mediciones antropométricas ISAK, tareas con bloques Pomodoro y movimientos financieros personales.",
      "Esta información se utiliza exclusivamente para calcular tus metas nutricionales, proyectar tu Somatocarta Heath-Carter, organizar tu productividad diaria y generar tus reportes personales o clínicos.",
    ],
  },
  {
    number: "02",
    title: "Consentimiento informado para datos sensibles de salud y finanzas",
    body: [
      "Las mediciones corporales, pliegues cutáneos, porcentajes de masa grasa/muscular, hábitos alimentarios e información financiera son datos personales de especial sensibilidad.",
      "Al registrarte en Kawsay y completar tu perfil o aceptar evaluaciones con tu nutricionista asignado, otorgas consentimiento expreso e informado para su almacenamiento seguro y procesamiento dentro de tu espacio privado.",
    ],
  },
  {
    number: "03",
    title: "Confidencialidad, aislamiento y seguridad de tus registros",
    body: [
      "Tus contraseñas se almacenan mediante algoritmos criptográficos irreversibles y cada consulta a tus registros verifica tu identidad y pertenencia antes de mostrar o modificar cualquier dato.",
      "En el flujo clínico, un nutricionista únicamente puede consultar el historial de los pacientes explícitamente asignados a su cuidado. Kawsay nunca vende, alquila ni cede tus datos personales a terceros con fines comerciales.",
    ],
  },
  {
    number: "04",
    title: "Uso responsable del Copiloto de Inteligencia Artificial",
    body: [
      "Cuando solicitas sugerencias de comidas o planificación del día, solo se envía el contexto nutricional o de tareas estrictamente necesario para elaborar la recomendación en tiempo real, sin exponer información financiera ni credenciales.",
    ],
  },
  {
    number: "05",
    title: "Tus derechos de acceso, rectificación, portabilidad y eliminación (Habeas Data)",
    body: [
      "Como titular de tus datos tienes derecho a conocer, actualizar y rectificar tu información desde tu perfil en cualquier momento, así como a descargar un respaldo completo y portable de todos tus registros.",
      "También puedes revocar tu consentimiento o solicitar la eliminación definitiva de tu cuenta y sus registros asociados. Si deseas ejercer estos derechos, puedes iniciar desde la configuración de tu perfil o comunicarte con el responsable de la plataforma.",
    ],
  },
];

export default function PrivacyPage() {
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
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Protección de Datos y Habeas Data · Kawsay
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Política de tratamiento de datos personales
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Última actualización: noviembre de 2026. Explicamos con claridad cómo protegemos tus
            datos de salud, antropometría ISAK, productividad y finanzas personales, y qué derechos
            tienes sobre ellos.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100">
        {PRIVACY_PILLARS.map((sec) => (
          <section key={sec.number} className="p-6 sm:p-8 space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                {sec.number}.
              </span>
              <h2 className="text-lg font-bold text-slate-900">{sec.title}</h2>
            </div>
            <div className="space-y-2.5 pl-0 sm:pl-7">
              {sec.body.map((paragraph) => (
                <p key={paragraph} className="text-sm text-slate-600 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Control total desde tu cuenta</h3>
          <p className="text-xs text-slate-600">
            Exporta tu historial completo cuando quieras o revisa nuestras condiciones generales.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/terminos"
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap"
          >
            Términos de uso
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Crear cuenta segura
          </Link>
        </div>
      </div>
    </div>
  );
}
