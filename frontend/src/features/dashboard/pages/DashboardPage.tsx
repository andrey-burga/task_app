import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Trash2,
  Flame,
  Wallet,
  CalendarClock,
  Activity,
  Timer,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { useTasks } from "../../tasks/hooks/useTasks";
import { useMeals } from "../../nutrition/hooks/useMeals";
import { useProfile } from "../../profile/hooks/userProfiles";
import { useFinance } from "../../finance/hooks/useFinance";
import { assessmentService, type DynamicReportResponse } from "../../assessment/services/assessments";
import DashboardStatsCombined from "../components/DashboardStatsCombined";
import { DailyFocusPlanCard } from "../components/DailyFocusPlanCard";

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);

interface MacroRingProps {
  label: string;
  current: number;
  goal: number;
  unit: string;
  strokeColor: string;
}

function MacroRing({ label, current, goal, unit, strokeColor }: MacroRingProps) {
  const pct = goal > 0 ? Math.min(100, Math.round((current / goal) * 100)) : 0;
  const r = 24;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center text-center p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="5"
          />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-xs font-bold text-slate-900 tabular-nums">{pct}%</span>
      </div>
      <span className="text-xs font-semibold text-slate-800 mt-2">{label}</span>
      <span className="text-[11px] text-slate-500 tabular-nums">
        {Math.round(current)} / {goal}
        {unit}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const localDate = new Date();
    const offset = localDate.getTimezoneOffset();
    return new Date(localDate.getTime() - offset * 60 * 1000).toISOString().split("T")[0];
  });

  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [isAddingQuickTask, setIsAddingQuickTask] = useState(false);

  const {
    tasks,
    loading: tasksLoading,
    stats: taskStats,
    addTask,
    toggleTask,
    removeTask,
  } = useTasks();
  const { mealsByType, loading: mealsLoading, stats: mealStats } = useMeals(selectedDate);
  const { profile } = useProfile();
  const {
    accounts,
    totalBalance,
    summary: financeSummary,
    projections,
    loading: financeLoading,
  } = useFinance();

  const [latestReport, setLatestReport] = useState<DynamicReportResponse | null>(null);
  const [loadingIsak, setLoadingIsak] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user?.id) return;

    const loadLatestIsak = async () => {
      try {
        setLoadingIsak(true);
        const list = await assessmentService.getPatientAssessments(user.id);
        if (active && list.length > 0) {
          const rep = await assessmentService.getFullReport(user.id, list[0].id);
          if (active) setLatestReport(rep);
        } else if (active) {
          setLatestReport(null);
        }
      } catch {
        if (active) setLatestReport(null);
      } finally {
        if (active) setLoadingIsak(false);
      }
    };

    void loadLatestIsak();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const goals = useMemo(() => {
    const kcalGoal = profile?.calories_goal ?? 0;
    const kcalRestantes = kcalGoal - mealStats.calories;
    return {
      kcalGoal,
      kcalRestantes,
      proteinGoal: profile?.protein_goal ?? 0,
      carbsGoal: profile?.carbs_goal ?? 0,
      fatsGoal: profile?.fats_goal ?? 0,
      caloriesPercent: kcalGoal > 0 ? (mealStats.calories / kcalGoal) * 100 : 0,
    };
  }, [profile, mealStats]);

  const priorityTasks = useMemo(() => {
    const pending = tasks.filter((t) => !t.completed);
    const completed = tasks.filter((t) => t.completed);
    return [...pending, ...completed].slice(0, 6);
  }, [tasks]);

  const nextFocusTask = useMemo(() => tasks.find((t) => !t.completed) ?? null, [tasks]);

  const todaysMealsCount = useMemo(
    () => Object.values(mealsByType).reduce((sum, group) => sum + group.foods_consumed.length, 0),
    [mealsByType]
  );

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickTaskTitle.trim();
    if (!clean) return;
    setIsAddingQuickTask(true);
    try {
      addTask(clean, "");
      setQuickTaskTitle("");
    } finally {
      setIsAddingQuickTask(false);
    }
  };

  if (tasksLoading || mealsLoading || financeLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-96 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
          <div className="lg:col-span-4 h-96 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const totalMonthExpenses = financeSummary.fixed_expenses + financeSummary.variable_expenses;
  const nextProjection = projections[0] ?? null;
  const insights = (taskStats.insights ?? []).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* CONTEXT STRIP */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Hola, {user?.username || "Kawsay"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tu panorama diario de ejecución, nutrición ISAK y flujo financiero.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 flex items-center gap-2 self-start sm:self-center">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label="Seleccionar fecha del resumen"
            className="text-xs font-semibold text-slate-700 bg-transparent outline-none cursor-pointer tabular-nums"
          />
        </div>
      </div>

      {/* ZONE 1: TOP KPI STRIP */}
      <DashboardStatsCombined
        taskStats={taskStats}
        mealStats={mealStats}
        goals={goals}
        financeStats={{
          totalBalance,
          spendingPower: financeSummary.spending_power,
          accountsCount: accounts.length,
        }}
        bodyStats={{
          bodyFatPct: latestReport?.body_composition.body_fat_percentage ?? null,
          leanMass: latestReport?.body_composition.lean_mass_kg ?? null,
          somatotype:
            latestReport && latestReport.somatotype.classification !== "Indeterminado"
              ? latestReport.somatotype.classification
              : null,
        }}
      />

      {/* ZONE 2: ASYMMETRIC 2-COLUMN BENTO GRID (65% LEFT / 35% RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (65% / 8 cols): Tasks + Pomodoro Quick-Focus & Macro Progress Rings */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tasks & Pomodoro Quick-Focus */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Prioridades de Hoy y Enfoque Rápido
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {taskStats.completed} completadas · {taskStats.today_focus_minutes ?? 0} min
                  Pomodoro hoy · racha {taskStats.current_streak ?? 0}d
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 tabular-nums mr-1">
                  <Flame className="w-4 h-4" />
                  {taskStats.current_streak ?? 0}d
                </span>
                <Link
                  to={nextFocusTask ? `/tasks?focus=${nextFocusTask.id}` : "/tasks"}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>Iniciar Pomodoro</span>
                </Link>
              </div>
            </div>

            <form onSubmit={handleQuickAddTask} className="flex gap-2.5">
              <input
                type="text"
                placeholder="Añadir una nueva tarea prioritaria..."
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:border-blue-500 outline-none"
              />
              <button
                type="submit"
                disabled={isAddingQuickTask || !quickTaskTitle.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir</span>
              </button>
            </form>

            {priorityTasks.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                No tienes tareas registradas todavía. Agrega tu primera tarea arriba.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {priorityTasks.map((task) => (
                  <li
                    key={task.id}
                    className="py-3 flex items-center justify-between gap-3 group"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 hover:text-blue-500 shrink-0" />
                      )}
                      <span
                        className={`text-sm truncate ${
                          task.completed
                            ? "line-through text-slate-400"
                            : "text-slate-800 font-medium"
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {!task.completed && (
                        <Link
                          to={`/tasks?focus=${task.id}`}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 px-2.5 py-1 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
                        >
                          Enfocar
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => removeTask(task.id)}
                        className="p-1.5 text-slate-300 hover:text-rose-600 rounded-lg transition-colors cursor-pointer opacity-80 group-hover:opacity-100"
                        title="Eliminar tarea"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 tabular-nums">
                {tasks.length} tarea(s) en agenda
              </span>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800"
              >
                <span>Abrir espacio de productividad</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* Macro Progress Rings */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Progreso Calórico y Macronutrientes
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {todaysMealsCount} alimento(s) registrados · Meta {goals.kcalGoal} kcal
                </p>
              </div>
              <Link
                to="/nutrition"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
              >
                <span>Registrar comidas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <MacroRing
                label="Calorías"
                current={mealStats.calories}
                goal={goals.kcalGoal}
                unit=""
                strokeColor={goals.kcalRestantes < 0 ? "#e11d48" : "#059669"}
              />
              <MacroRing
                label="Proteína"
                current={mealStats.protein}
                goal={goals.proteinGoal}
                unit="g"
                strokeColor="#2563eb"
              />
              <MacroRing
                label="Carbohidratos"
                current={mealStats.carbs}
                goal={goals.carbsGoal}
                unit="g"
                strokeColor="#0d9488"
              />
              <MacroRing
                label="Grasas"
                current={mealStats.fats}
                goal={goals.fatsGoal}
                unit="g"
                strokeColor="#d97706"
              />
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (35% / 4 cols): ISAK Snapshot, Net Balance & Kawsay AI Insights */}
        <div className="lg:col-span-4 space-y-6">
          {/* Latest ISAK Snapshot */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Última Evaluación ISAK</h2>
                <p className="text-xs text-slate-500">Composición corporal clínica</p>
              </div>
              <Activity className="w-4 h-4 text-emerald-600" />
            </div>

            {loadingIsak ? (
              <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
            ) : latestReport ? (
              <div className="grid grid-cols-3 gap-2.5 text-center tabular-nums">
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/60">
                  <span className="block text-[11px] text-emerald-700 font-medium">% Grasa</span>
                  <span className="text-base font-bold text-slate-900">
                    {latestReport.body_composition.body_fat_percentage ?? "N/D"}%
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="block text-[11px] text-slate-500">Masa Magra</span>
                  <span className="text-base font-bold text-slate-900">
                    {latestReport.body_composition.lean_mass_kg ?? "N/D"} kg
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="block text-[11px] text-slate-500">Somatotipo</span>
                  <span className="text-xs font-bold text-slate-900 block mt-1 truncate">
                    {latestReport.somatotype.classification}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-3">
                Aún no registras evaluaciones ISAK en tu expediente.
              </p>
            )}

            <Link
              to="/body-composition"
              className="inline-flex items-center justify-between w-full pt-3 border-t border-slate-100 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <span>Ver Somatocarta y PDF</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </section>

          {/* Net Financial Balance */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Balance Financiero</h2>
                <p className="text-xs text-slate-500">{accounts.length} cuenta(s) activas</p>
              </div>
              <Wallet className="w-4 h-4 text-amber-600" />
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-xs text-slate-500 block">Saldo disponible total</span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(totalBalance)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="p-3 rounded-xl border border-slate-200/80">
                <span className="text-xs text-slate-500 block">Ingresos mes</span>
                <span className="text-sm font-bold text-emerald-600">
                  {formatCurrency(financeSummary.income)}
                </span>
              </div>
              <div className="p-3 rounded-xl border border-slate-200/80">
                <span className="text-xs text-slate-500 block">Gastos mes</span>
                <span className="text-sm font-bold text-rose-600">
                  {formatCurrency(totalMonthExpenses)}
                </span>
              </div>
            </div>

            {nextProjection && (
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 tabular-nums">
                <span className="text-slate-600 inline-flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
                  Cuotas {nextProjection.label}
                </span>
                <span className="font-bold text-slate-900">
                  {formatCurrency(nextProjection.total_due)}
                </span>
              </div>
            )}

            <Link
              to="/finance"
              className="inline-flex items-center justify-between w-full pt-3 border-t border-slate-100 text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              <span>Abrir módulo financiero</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </section>

          {/* Compact Kawsay Intelligence Insights */}
          {insights.length > 0 && (
            <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-slate-900">Kawsay Intelligence</h2>
              </div>

              <div className="space-y-3">
                {insights.map((insight) => (
                  <Link
                    key={insight.id}
                    to={insight.action_path}
                    className="block p-3.5 rounded-xl bg-slate-50/80 hover:bg-emerald-50/40 border border-slate-200/70 transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-800 truncate pr-2">
                        {insight.title}
                      </span>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums shrink-0">
                        {insight.metric_label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {insight.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* ZONE 3: DAILY AI FOCUS & ENERGY PLANNER */}
      <DailyFocusPlanCard selectedDate={selectedDate} pendingCount={taskStats.pending} />
    </div>
  );
}