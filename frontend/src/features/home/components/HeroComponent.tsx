import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play, Pause, RotateCcw, ArrowRight, Activity, CheckCircle2, Wallet } from "lucide-react";

export default function HeroComponent() {
  // Interactive live Pomodoro preview inside the Hero UI mockup
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 25 * 60));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className="relative overflow-hidden bg-white border-b border-slate-200/80 py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Copy & Dual CTAs */}
        <div className="lg:col-span-6 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Nutrición Inteligente · Enfoque Diario · Finanzas Claras
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-slate-900 leading-[1.08] text-balance">
            Domina tu energía física, tu enfoque diario y tus finanzas en un solo lugar
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            Alinea tu alimentación con tu composición corporal real, protege tu concentración con
            bloques Pomodoro sin agotamiento y toma el control tranquilo de tus gastos y cuotas.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-6 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Crear mi cuenta gratis</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center justify-center px-6 h-12 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Probar demo interactiva
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100 max-w-xl">
            <div>
              <p className="text-sm font-bold text-slate-900">Nutrición a medida</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                Personalizada a tu composición real
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-700">Enfoque sostenible</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                Bloques de trabajo sin agotamiento
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Claridad financiera</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                Control total de metas y cuotas
              </p>
            </div>
          </div>
        </div>

        {/* Right Interactive UI Preview Mockup */}
        <div className="lg:col-span-6">
          <div className="bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 sm:p-6 space-y-4">
            {/* Mockup Header */}
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">Vista previa del sistema</p>
                <p className="text-sm font-bold text-slate-900">Centro de Control Diario</p>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-700 tabular-nums">
                2,180 / 2,400 kcal
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Interactive Pomodoro Card */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Enfoque Pomodoro
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums">Bloque 2/4</span>
                </div>

                <div className="py-1">
                  <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
                    {mm}:{ss}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    Revisar plan semanal y presupuesto
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{running ? "Pausar" : "Iniciar"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setSecondsLeft(25 * 60);
                    }}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    aria-label="Reiniciar temporizador"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Live SVG Somatochart Snippet */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    Somatocarta ISAK
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    2.6 - 5.1 - 2.4
                  </span>
                </div>

                <svg viewBox="0 0 200 130" className="w-full h-28" aria-label="Mini Somatocarta ISAK">
                  <line x1="100" y1="14" x2="100" y2="116" stroke="#e2e8f0" strokeWidth="1" />
                  <line x1="28" y1="78" x2="172" y2="78" stroke="#e2e8f0" strokeWidth="1" />
                  <path
                    d="M 100 18 Q 146 38 164 102 Q 100 124 36 102 Q 54 38 100 18 Z"
                    fill="#f8fafc"
                    stroke="#cbd5e1"
                    strokeWidth="1.5"
                  />
                  {/* Trajectory path */}
                  <polyline
                    points="82,74 91,62 98,52"
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                  <circle cx="82" cy="74" r="3" fill="#94a3b8" />
                  <circle cx="91" cy="62" r="3.5" fill="#14b8a6" />
                  <circle cx="98" cy="52" r="5" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
                  <text x="100" y="12" textAnchor="middle" className="fill-slate-400 text-[8px] font-semibold">
                    Mesomorfia
                  </text>
                </svg>

                <p className="text-[11px] text-slate-500">
                  Meso-endomórfico · Masa magra <strong className="text-slate-800 tabular-nums">61.4 kg</strong>
                </p>
              </div>
            </div>

            {/* Bottom Row: Macros + Finance Balance */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">Metas de Macronutrientes</span>
                  <span className="text-emerald-700 font-semibold tabular-nums">88% completado</span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Proteína</span>
                      <span className="font-semibold text-slate-900">152g</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full w-[92%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Carbos</span>
                      <span className="font-semibold text-slate-900">210g</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full w-[84%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Grasas</span>
                      <span className="font-semibold text-slate-900">58g</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full w-[78%]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Balance neto</span>
                  <Wallet className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">$2,450.00</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  Cuota mensual próxima: $125.00
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}