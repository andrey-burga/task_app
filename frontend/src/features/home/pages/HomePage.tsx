import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroComponent from "../components/HeroComponent";
import EcosystemSynergySection from "../components/EcosystemSynergySection";
import RoleShowcaseSection from "../components/RoleShowcaseSection";
import GoalSimulatorSection from "../components/GoalSimulatorSection";
import PricingAndProofSection from "../components/PricingAndProofSection";
import FAQComponent from "../components/FAQComponent";
import PrimeraImg from "../../../assets/Primera.png";

export default function Homepage() {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <HeroComponent />

      <EcosystemSynergySection />

      <RoleShowcaseSection />

      <GoalSimulatorSection />

      <PricingAndProofSection />

      <section id="preguntas" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-white py-8 px-6 sm:px-8 rounded-2xl border border-slate-200/80">
          <FAQComponent
            title="Preguntas frecuentes"
            subtitle="Todo lo que necesitas saber antes de empezar tu camino con Kawsay"
            image={PrimeraImg}
            faqs={[
              {
                question: "¿Cómo funciona la Somatocarta ISAK y el reporte PDF?",
                answer:
                  "A partir de tus pliegues, perímetros y diámetros óseos, Kawsay calcula tu somatotipo Heath-Carter, porcentaje de grasa corporal y masa muscular, proyecta tu evolución visualmente y genera un informe clínico descargable en PDF.",
              },
              {
                question: "¿Qué hace el Copiloto IA de Kawsay?",
                answer:
                  "Analiza las calorías y macronutrientes que te faltan en el día para sugerir combinaciones prácticas de alimentos, y ordena tus pendientes prioritarios en bloques de enfoque Pomodoro según tu energía disponible.",
              },
              {
                question: "¿Cómo se conectan tareas, enfoque Pomodoro y finanzas?",
                answer:
                  "Cada tarea admite prioridad, categoría, fecha límite y bloques Pomodoro acumulados, mientras tu tablero diario reúne pendientes clave, metas de nutrición, racha de constancia de 14 días y proyección de cuotas a 6 meses.",
              },
              {
                question: "¿Puedo probar la plataforma antes de crear mi cuenta?",
                answer:
                  "Sí. En la pantalla de acceso puedes entrar en un clic tanto a la vista personal como al consultorio para nutricionistas con ejemplos reales, y cuando quieras guardar tus propios datos creas tu cuenta gratis en 60 segundos.",
              },
            ]}
          />
        </div>
      </section>

      {/* Persuasive Closing CTA Banner */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-400">
              Empieza hoy en menos de 60 segundos
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Recupera el control de tu energía, tu tiempo y tus finanzas desde un solo lugar
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Crea tu cuenta gratuita para guardar tus metas, comidas, bloques de enfoque y
              finanzas personales con total privacidad.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-6 h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Crear mi cuenta gratis</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-6 h-12 rounded-xl border border-slate-700 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Probar demo interactiva
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}