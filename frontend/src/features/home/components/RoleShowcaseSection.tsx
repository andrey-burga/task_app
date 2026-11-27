import { useState } from "react";
import { Link } from "react-router-dom";
import { User, Stethoscope, Shield, ArrowRight, Check } from "lucide-react";

type RoleTabId = "client" | "nutritionist" | "admin";

interface RoleProfile {
  id: RoleTabId;
  tabLabel: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  highlights: string[];
  metrics: Array<{ label: string; value: string }>;
  demoEmail: string;
  ctaLabel: string;
}

const ROLE_PROFILES: RoleProfile[] = [
  {
    id: "client",
    tabLabel: "Para Ti / Atletas",
    title: "Tu tablero diario de ejecución, nutrición y dinero",
    description:
      "Centraliza tus tareas prioritarias con sesiones Pomodoro reales, registra comidas por gramos con ayuda del Copiloto IA, sigue tu evolución ISAK y proyecta compras en cuotas.",
    icon: <User className="w-4 h-4" />,
    highlights: [
      "Bento Dashboard con tareas, macros restantes y balance neto",
      "Temporizador Pomodoro vinculado a tu racha de 14 días",
      "Somatocarta Heath-Carter y exportación portable en JSON",
    ],
    metrics: [
      { label: "Enfoque hoy", value: "75 min" },
      { label: "Energía restante", value: "420 kcal" },
      { label: "Balance libre", value: "$1,320" },
    ],
    demoEmail: "cliente@kawsay.app",
    ctaLabel: "Probar como Usuario",
  },
  {
    id: "nutritionist",
    tabLabel: "Para Nutricionistas",
    title: "Cabina clínica ISAK sin formularios interminables",
    description:
      "Gestiona tu lista de pacientes en vista dividida, captura pliegues, perímetros y diámetros óseos con cálculo instantáneo y descarga informes clínicos en PDF en un clic.",
    icon: <Stethoscope className="w-4 h-4" />,
    highlights: [
      "Roster lateral de pacientes con búsqueda y última consulta",
      "Estudio por pestañas: Resumen & Somatocarta, Nueva Evaluación y PDF",
      "Agenda automática generada desde fechas de próximo control",
    ],
    metrics: [
      { label: "Pacientes activos", value: "14" },
      { label: "Fórmula", value: "ISAK Nivel 2" },
      { label: "Reportes", value: "PDF clínico" },
    ],
    demoEmail: "nutri@kawsay.app",
    ctaLabel: "Probar como Nutricionista",
  },
  {
    id: "admin",
    tabLabel: "Para Administradores",
    title: "Control operativo de usuarios, roles y catálogo",
    description:
      "Supervisa métricas globales de adopción, asigna roles clínicos, administra la base de alimentos por cada 100g y audita bitácoras nutricionales con claridad.",
    icon: <Shield className="w-4 h-4" />,
    highlights: [
      "Gestión de roles y activación de cuentas en tiempo real",
      "CRUD completo de alimentos con calorías y macros normalizados",
      "Auditoría diaria de ingesta por usuario y fecha",
    ],
    metrics: [
      { label: "Catálogo base", value: "100g est." },
      { label: "Permisos", value: "RBAC estricto" },
      { label: "Auditoría", value: "En vivo" },
    ],
    demoEmail: "admin@kawsay.app",
    ctaLabel: "Probar como Administrador",
  },
];

export default function RoleShowcaseSection() {
  const [activeTab, setActiveTab] = useState<RoleTabId>("client");
  const current = ROLE_PROFILES.find((r) => r.id === activeTab) ?? ROLE_PROFILES[0];

  return (
    <section id="perfiles" className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Diseñado para cada perfil
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1.5 text-balance">
            Una arquitectura que se adapta a tu rol desde el primer clic
          </h2>
        </div>

        {/* 3-Tab Interactive Switcher */}
        <div
          role="tablist"
          aria-label="Perfiles de usuario en Kawsay"
          className="inline-flex bg-slate-200/70 p-1 rounded-xl self-start md:self-auto"
        >
          {ROLE_PROFILES.map((role) => {
            const isActive = role.id === activeTab;
            return (
              <button
                key={role.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(role.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {role.icon}
                <span>{role.tabLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Role Workspace Showcase Panel */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {current.title}
          </h3>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {current.description}
          </p>

          <ul className="space-y-2.5 pt-1">
            {current.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 flex flex-wrap items-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <span className="text-xs font-mono text-slate-500">
              Demo: {current.demoEmail} · 123456
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Vista rápida del espacio de trabajo
          </p>

          <div className="grid grid-cols-3 gap-3 tabular-nums">
            {current.metrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-white border border-slate-200/80 rounded-xl p-3"
              >
                <p className="text-[11px] text-slate-500 truncate">{metric.label}</p>
                <p className="text-sm font-bold text-slate-900 mt-1 truncate">{metric.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">Flujo integrado</span>
              <span className="text-emerald-700 font-semibold">En producción</span>
            </div>
            <div className="space-y-2">
              {current.highlights.map((h, idx) => (
                <div
                  key={h}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="text-slate-600 truncate pr-3">{h}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
