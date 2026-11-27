import { Activity, BrainCircuit, Wallet } from "lucide-react";

const PILLARS = [
  {
    index: "01.",
    pillar: "Salud y Composición ISAK",
    title: "Energía estable respaldada por antropometría clínica",
    description:
      "Ajusta tus calorías, proteínas y somatotipos Heath-Carter con datos reales para evitar caídas de glucosa durante jornadas exigentes.",
    benefit: "Base fisiológica para sostener atención profunda",
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200/80",
    icon: <Activity className="w-5 h-5 text-emerald-700" />,
  },
  {
    index: "02.",
    pillar: "Productividad y Pomodoro",
    title: "Bloques de enfoque conectados a tus prioridades reales",
    description:
      "Convierte tareas pendientes en sesiones Pomodoro registradas en base de datos, con mapa de consistencia de 14 días y planificador IA.",
    benefit: "Ejecución medible sin fatiga por decisiones",
    accent: "text-blue-700 bg-blue-50 border-blue-200/80",
    icon: <BrainCircuit className="w-5 h-5 text-blue-700" />,
  },
  {
    index: "03.",
    pillar: "Claridad Financiera",
    title: "Menos carga mental con control de cuentas y cuotas",
    description:
      "Visualiza tu saldo real, separa gastos fijos de variables y proyecta tus cuotas a 6 meses para tomar decisiones tranquilas cada mes.",
    benefit: "Tranquilidad financiera que protege tu concentración",
    accent: "text-amber-700 bg-amber-50 border-amber-200/80",
    icon: <Wallet className="w-5 h-5 text-amber-700" />,
  },
];

export default function EcosystemSynergySection() {
  return (
    <section id="ecosistema" className="py-16 lg:py-20 bg-white border-y border-slate-200/80 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Cómo funciona el ecosistema Kawsay
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1.5 text-balance">
            Tres pilares que trabajan juntos para multiplicar tu claridad diaria
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            La nutrición precisa alimenta tu enfoque cognitivo en sesiones Pomodoro, mientras la
            previsibilidad financiera elimina el ruido mental fuera de horario.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PILLARS.map((item) => (
            <article
              key={item.index}
              className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {item.index} {item.pillar}
                  </span>
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${item.accent}`}>
                    {item.icon}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 leading-snug">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 text-xs font-semibold text-slate-800">
                Resultado: <span className="text-emerald-700">{item.benefit}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
