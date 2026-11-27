import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal, Sparkles, ArrowRight } from "lucide-react";

type SimGoal = "fat_loss" | "muscle_gain" | "focus_energy";

const GOAL_PRESETS: Record<
  SimGoal,
  {
    label: string;
    kcalFactor: number;
    proteinPerKg: number;
    fatPerKg: number;
    pomodoroBlocks: number;
    focusWindow: string;
    insight: string;
  }
> = {
  fat_loss: {
    label: "Perder Grasa",
    kcalFactor: 26,
    proteinPerKg: 2.1,
    fatPerKg: 0.75,
    pomodoroBlocks: 4,
    focusWindow: "08:30 – 11:30 · Alta prioridad",
    insight:
      "Déficit calórico inteligente con proteína alta para proteger tu masa muscular y sostener tu claridad mental durante la mañana.",
  },
  muscle_gain: {
    label: "Ganar Masa Muscular",
    kcalFactor: 35,
    proteinPerKg: 2.0,
    fatPerKg: 0.9,
    pomodoroBlocks: 5,
    focusWindow: "09:00 – 12:30 · Entreno + Enfoque",
    insight:
      "Superávit limpio con suficiente energía de carbohidratos para impulsar entrenamientos progresivos y recuperación muscular constante.",
  },
  focus_energy: {
    label: "Máximo Enfoque y Energía",
    kcalFactor: 30,
    proteinPerKg: 1.85,
    fatPerKg: 0.85,
    pomodoroBlocks: 6,
    focusWindow: "08:00 – 13:00 · Deep Work",
    insight:
      "Balance metabólico estable diseñado para evitar picos de somnolencia tras las comidas y rendir al máximo en tus bloques Pomodoro.",
  },
};

export default function GoalSimulatorSection() {
  const [goal, setGoal] = useState<SimGoal>("focus_energy");
  const [weightKg, setWeightKg] = useState<number>(72);

  const calculation = useMemo(() => {
    const preset = GOAL_PRESETS[goal];
    const calories = Math.round(weightKg * preset.kcalFactor);
    const protein = Math.round(weightKg * preset.proteinPerKg);
    const fats = Math.round(weightKg * preset.fatPerKg);
    const remainingKcal = Math.max(200, calories - protein * 4 - fats * 9);
    const carbs = Math.round(remainingKcal / 4);
    const focusMinutes = preset.pomodoroBlocks * 25;

    return {
      ...preset,
      calories,
      protein,
      carbs,
      fats,
      focusMinutes,
    };
  }, [goal, weightKg]);

  return (
    <section id="simulador" className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Simulador interactivo</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1.5 text-balance">
              Mira cómo Kawsay se adapta a tu meta de hoy
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Elige tu objetivo y ajusta tu peso para descubrir al instante tus metas de nutrición
              y tus bloques diarios de enfoque recomendados.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">¿Qué quieres lograr primero?</span>
            <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-xl">
              {(Object.keys(GOAL_PRESETS) as SimGoal[]).map((key) => {
                const active = goal === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setGoal(key)}
                    className={`flex-1 min-w-[120px] py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {GOAL_PRESETS[key].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-weight" className="font-semibold text-slate-700">
                Peso corporal de referencia
              </label>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {weightKg} kg
              </span>
            </div>
            <input
              id="sim-weight"
              type="range"
              min={50}
              max={110}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>50 kg</span>
              <span>80 kg</span>
              <span>110 kg</span>
            </div>
          </div>
        </div>

        {/* Right Live Output */}
        <div className="lg:col-span-7 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div className="bg-white border border-slate-200/80 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Calorías / día</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{calculation.calories}</p>
              <p className="text-[11px] text-emerald-700">kcal objetivo</p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Proteína</p>
              <p className="text-xl font-bold text-blue-700 mt-1">{calculation.protein}g</p>
              <p className="text-[11px] text-slate-500">{calculation.protein * 4} kcal</p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Carbohidratos</p>
              <p className="text-xl font-bold text-emerald-700 mt-1">{calculation.carbs}g</p>
              <p className="text-[11px] text-slate-500">{calculation.carbs * 4} kcal</p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Grasas</p>
              <p className="text-xl font-bold text-amber-600 mt-1">{calculation.fats}g</p>
              <p className="text-[11px] text-slate-500">{calculation.fats * 9} kcal</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Recomendación sugerida · {calculation.label}
              </span>
              <span className="font-mono text-slate-600 tabular-nums">
                {calculation.pomodoroBlocks} bloques Pomodoro ({calculation.focusMinutes} min)
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{calculation.insight}</p>
            <p className="text-[11px] font-medium text-slate-500">
              Ventana sugerida: <span className="text-slate-800">{calculation.focusWindow}</span>
            </p>
          </div>

          <div className="flex justify-end">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Guardar este objetivo en mi cuenta</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
