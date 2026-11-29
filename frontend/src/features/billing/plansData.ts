import type { UserPlan } from "../../types/profile";

export interface PlanDefinition {
  id: UserPlan;
  name: string;
  tagline: string;
  priceMonthly: string;
  cadence: string;
  highlighted?: boolean;
  ctaLabel: string;
  features: string[];
}

export const KAWSAY_PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Esencial",
    tagline: "Para iniciar tus hábitos diarios y probar el ecosistema",
    priceMonthly: "$0",
    cadence: "/mes · Gratis para siempre",
    ctaLabel: "Comenzar gratis",
    features: [
      "Tareas, prioridades y temporizador Pomodoro",
      "Registro diario de comidas y metas calóricas",
      "Copiloto IA (2 consultas gratuitas al día)",
      "1 cuenta financiera para ingresos y gastos",
      "Hasta 2 pacientes en modo especialista",
    ],
  },
  {
    id: "pro",
    name: "Kawsay Pro",
    tagline: "Para atletas y usuarios que quieren claridad total sin límites",
    priceMonthly: "$9.99",
    cadence: "/mes · Prueba 7 días gratis",
    highlighted: true,
    ctaLabel: "Probar Kawsay Pro",
    features: [
      "Copiloto IA ilimitado (nutrición y enfoque diario)",
      "Cuentas financieras y tarjetas ilimitadas",
      "Proyección automática de cuotas a 6 meses",
      "Historial completo de Somatocarta y tendencia ISAK",
      "Descarga ilimitada de tus reportes ISAK en PDF",
    ],
  },
  {
    id: "clinical",
    name: "Kawsay Clínico",
    tagline: "Para nutricionistas, preparadores físicos y consultas ISAK",
    priceMonthly: "$24.99",
    cadence: "/mes · Prueba 7 días gratis",
    ctaLabel: "Activar Kawsay Clínico",
    features: [
      "Todo lo incluido en Kawsay Pro",
      "Cartera ilimitada de pacientes activos",
      "Estudio ISAK completo (Heath-Carter y 5 componentes)",
      "Reportes clínicos PDF listos para entregar al paciente",
      "Agenda de seguimiento y próximas visitas",
    ],
  },
];

export const PLAN_LABELS: Record<UserPlan, string> = {
  free: "Plan Esencial",
  pro: "Plan Pro",
  clinical: "Plan Clínico",
};
