import { Link } from "react-router-dom";
import { CheckCircle2, Flame, Activity, Wallet } from "lucide-react";

interface DashboardStatsCombinedProps {
  taskStats: {
    total: number;
    completed: number;
    pending: number;
    current_streak?: number;
  };
  mealStats: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  goals: {
    kcalGoal: number;
    kcalRestantes: number;
    proteinGoal: number;
    carbsGoal: number;
    fatsGoal: number;
    caloriesPercent: number;
  };
  financeStats: {
    totalBalance: number;
    spendingPower: number;
    accountsCount: number;
  };
  bodyStats: {
    bodyFatPct: number | null;
    leanMass: number | null;
    somatotype: string | null;
  };
}

const fmtMoney = (n: number) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);

export default function DashboardStatsCombined({
  taskStats,
  mealStats,
  goals,
  financeStats,
  bodyStats,
}: DashboardStatsCombinedProps) {
  const streak = taskStats?.current_streak ?? 0;
  const taskPercent =
    taskStats.total > 0 ? Math.min(100, Math.round((taskStats.completed / taskStats.total) * 100)) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* 1. PRODUCTIVIDAD (Blue Semantic Accent) */}
      <Link
        to="/tasks"
        className="bg-white border border-slate-200/80 hover:border-blue-300 rounded-2xl p-5 flex flex-col justify-between transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Productividad
          </span>
          <CheckCircle2 className="w-4 h-4 text-blue-600" />
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <h3 className="text-2xl font-bold text-slate-900 tabular-nums">
            {taskStats.completed}
            <span className="text-slate-400 font-medium text-sm">/{taskStats.total}</span>
          </h3>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 tabular-nums">
            <Flame className="w-3.5 h-3.5" />
            {streak} {streak === 1 ? "día" : "días"}
          </span>
        </div>
        <div className="mt-3">
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${taskPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {taskStats.pending} pendiente(s) hoy
          </p>
        </div>
      </Link>

      {/* 2. NUTRICIÓN (Emerald Semantic Accent) */}
      <Link
        to="/nutrition"
        className="bg-white border border-slate-200/80 hover:border-emerald-300 rounded-2xl p-5 flex flex-col justify-between transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Energía Diaria
          </span>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {Math.round(mealStats.calories)} / {goals.kcalGoal} kcal
          </span>
        </div>
        <div className="mt-3">
          <h3
            className={`text-2xl font-bold tabular-nums ${
              goals.kcalRestantes < 0 ? "text-rose-600" : "text-slate-900"
            }`}
          >
            {Math.round(goals.kcalRestantes)}{" "}
            <span className="text-xs font-medium text-slate-500">kcal rest.</span>
          </h3>
        </div>
        <div className="mt-3">
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                goals.kcalRestantes < 0 ? "bg-rose-500" : "bg-emerald-600"
              }`}
              style={{ width: `${Math.min(100, goals.caloriesPercent)}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            P {Math.round(mealStats.protein)}g · C {Math.round(mealStats.carbs)}g · G{" "}
            {Math.round(mealStats.fats)}g
          </p>
        </div>
      </Link>

      {/* 3. COMPOSICIÓN CORPORAL ISAK (Teal/Emerald Semantic Accent) */}
      <Link
        to="/body-composition"
        className="bg-white border border-slate-200/80 hover:border-teal-300 rounded-2xl p-5 flex flex-col justify-between transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Estado ISAK
          </span>
          <Activity className="w-4 h-4 text-teal-600" />
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-bold text-slate-900 tabular-nums">
            {bodyStats.bodyFatPct !== null ? `${bodyStats.bodyFatPct}%` : "N/D"}
            <span className="text-xs font-medium text-slate-500 ml-1.5">grasa</span>
          </h3>
        </div>
        <p className="text-xs text-slate-500 mt-3 tabular-nums">
          {bodyStats.leanMass !== null
            ? `Masa magra ${bodyStats.leanMass} kg${
                bodyStats.somatotype ? ` · ${bodyStats.somatotype}` : ""
              }`
            : "Sin evaluación ISAK registrada"}
        </p>
      </Link>

      {/* 4. BALANCE FINANCIERO (Amber Semantic Accent) */}
      <Link
        to="/finance"
        className="bg-white border border-slate-200/80 hover:border-amber-300 rounded-2xl p-5 flex flex-col justify-between transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Balance Total
          </span>
          <Wallet className="w-4 h-4 text-amber-600" />
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-bold text-slate-900 tabular-nums">
            {fmtMoney(financeStats.totalBalance)}
          </h3>
        </div>
        <p className="text-xs text-slate-500 mt-3 tabular-nums">
          {financeStats.accountsCount} cuenta(s) · Libre mes {fmtMoney(financeStats.spendingPower)}
        </p>
      </Link>
    </div>
  );
}