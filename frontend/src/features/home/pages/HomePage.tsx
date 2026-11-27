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
            subtitle="Respuestas rápidas sobre ISAK, Pomodoro, finanzas personales y persistencia"
            image={PrimeraImg}
            faqs={[
              {
                question: "¿Cómo funciona la Somatocarta ISAK y el reporte PDF?",
                answer:
                  "El módulo antropométrico calcula endomorfia, mesomorfia y ectomorfia Heath-Carter, porcentaje de grasa corporal y masa muscular a partir de pliegues, perímetros y diámetros, proyectando tu trayectoria en SVG y generando un informe clínico descargable en PDF.",
              },
              {
                question: "¿Qué hace el Copiloto IA de Kawsay?",
                answer:
                  "Analiza tus calorías y macros restantes del día para sugerir combinaciones reales del catálogo de alimentos, y organiza tus pendientes priorizados en bloques de trabajo y sesiones Pomodoro según tu energía actual.",
              },
              {
                question: "¿Cómo se conectan tareas, enfoque Pomodoro y finanzas?",
                answer:
                  "Cada tarea admite prioridad, categoría, fecha límite y sesiones Pomodoro persistentes en base de datos, mientras que tu tablero diario consolida tareas críticas, macros del día, rachas de 14 días y proyección de cuotas a 6 meses.",
              },
              {
                question: "¿Puedo probar los roles de Cliente, Nutricionista y Administrador?",
                answer:
                  "Sí. En la pantalla de acceso cuentas con inicio rápido en un clic para explorar las tres vistas reales con datos de ejemplo persistidos.",
              },
            ]}
          />
        </div>
      </section>
    </div>
  );
}