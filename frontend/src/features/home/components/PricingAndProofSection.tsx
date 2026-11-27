import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";

const TIERS = [
  {
    name: "Plan Personal",
    audience: "Para personas y atletas individuales",
    price: "Gratis",
    cadence: "Empieza en menos de 60 segundos",
    featured: false,
    ctaLabel: "Crear mi cuenta gratis",
    ctaTo: "/register",
    features: [
      "Tareas diarias con prioridades y temporizador Pomodoro",
      "Registro de comidas con metas personalizadas de calorías y macros",
      "Copiloto IA para sugerir platos y organizar tu jornada",
      "Control de cuentas, gastos fijos/variables y cuotas a 6 meses",
      "Respaldo completo y descarga portátil de tu historial personal",
    ],
  },
  {
    name: "Consultorio Clínico ISAK",
    audience: "Para nutricionistas y especialistas",
    price: "Demo Guiada",
    cadence: "Explora el flujo clínico completo",
    featured: true,
    ctaLabel: "Probar demo clínica",
    ctaTo: "/login",
    features: [
      "Cartera de pacientes con historial cronológico de consultas",
      "Captura de pliegues, perímetros y diámetros Heath-Carter",
      "Somatocarta interactiva con evolución entre evaluaciones",
      "Gráficas claras de recomposición (peso, masa magra y masa grasa)",
      "Generación instantánea de informes clínicos en PDF",
    ],
  },
];

export default function PricingAndProofSection() {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
          Acceso simple y transparente
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1.5 text-balance">
          Crea tu espacio personal gratis o prueba el estudio clínico ISAK
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 border ${
              tier.featured
                ? "bg-slate-900 text-white border-slate-800"
                : "bg-white text-slate-900 border-slate-200/80"
            }`}
          >
            <div className="space-y-4">
              <div>
                <p
                  className={`text-xs font-semibold ${
                    tier.featured ? "text-emerald-400" : "text-emerald-700"
                  }`}
                >
                  {tier.audience}
                </p>
                <div className="flex items-baseline justify-between gap-4 mt-2">
                  <h3 className="text-xl font-bold">{tier.name}</h3>
                  <div className="text-right tabular-nums">
                    <span className="text-2xl font-bold">{tier.price}</span>
                    <span
                      className={`block text-[11px] ${
                        tier.featured ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {tier.cadence}
                    </span>
                  </div>
                </div>
              </div>

              <ul
                className={`space-y-2.5 pt-4 border-t ${
                  tier.featured ? "border-slate-800" : "border-slate-100"
                }`}
              >
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        tier.featured ? "text-emerald-400" : "text-emerald-600"
                      }`}
                    />
                    <span className={tier.featured ? "text-slate-200" : "text-slate-700"}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={tier.ctaTo}
              className={`inline-flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                tier.featured
                  ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                  : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              <span>{tier.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
