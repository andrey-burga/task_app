import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Flame, Search, ListTodo } from "lucide-react";
import { useTasks } from "../hooks/useTasks";
import TaskList from "../components/TaskList";
import TaskForm from "../components/TaskForm";
import DashboardStats from "../../dashboard/components/DashboardStats";
import { FocusTimerWidget } from "../components/FocusTimerWidget";
import { ProductivityActivityChart } from "../components/ProductivityActivityChart";
import type { TaskCategory, TaskPriority } from "../../../types/task";

type ViewFilter = "today" | "pending" | "completed" | "all";
type CategoryFilter = "all" | TaskCategory;
type SortMode = "priority" | "due_date" | "recent";

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  alta: 3,
  media: 2,
  baja: 1,
};

export default function TasksPage() {
  const {
    tasks,
    loading,
    stats,
    addTask,
    removeTask,
    toggleTask,
    editTask,
    logFocusSession,
    isLoggingFocus,
  } = useTasks();

  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<ViewFilter>("pending");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("priority");
  const [search, setSearch] = useState("");
  const [focusedTaskId, setFocusedTaskId] = useState<number | null>(() => {
    const raw = searchParams.get("focus");
    const parsed = raw ? Number(raw) : NaN;
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  });

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const pendingTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);

  const filteredTasks = useMemo(() => {
    const safeTasks = Array.isArray(tasks) ? tasks : [];

    const filtered = safeTasks.filter((task) => {
      if (filter === "today") {
        const isDueTodayOrOverdue = Boolean(task.due_date && task.due_date <= todayStr);
        const isCreatedToday = task.created_at?.startsWith(todayStr);
        if (!isDueTodayOrOverdue && !isCreatedToday) return false;
      } else if (filter === "pending" && task.completed) {
        return false;
      } else if (filter === "completed" && !task.completed) {
        return false;
      }

      if (categoryFilter !== "all" && task.category !== categoryFilter) {
        return false;
      }

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchesTitle = (task.title || "").toLowerCase().includes(q);
        const matchesDesc = (task.description || "").toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      if (sortMode === "priority") {
        const pa = PRIORITY_WEIGHT[a.priority || "media"] ?? 2;
        const pb = PRIORITY_WEIGHT[b.priority || "media"] ?? 2;
        if (pa !== pb) return pb - pa;
        const da = a.due_date || "9999-12-31";
        const db = b.due_date || "9999-12-31";
        if (da !== db) return da.localeCompare(db);
      } else if (sortMode === "due_date") {
        const da = a.due_date || "9999-12-31";
        const db = b.due_date || "9999-12-31";
        if (da !== db) return da.localeCompare(db);
      }

      return (b.created_at || "").localeCompare(a.created_at || "");
    });
  }, [tasks, filter, categoryFilter, sortMode, search, todayStr]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-96 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
          <div className="lg:col-span-8 h-96 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const streak = stats?.current_streak || 0;

  return (
    <div className="space-y-6">
      {/* Context Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Productividad y Enfoque
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Gestiona prioridades, fechas límite y bloques Pomodoro sincronizados con tu racha diaria.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 px-4 py-2.5 rounded-xl flex items-center gap-3 self-start sm:self-center">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </div>
          <div className="tabular-nums">
            <p className="text-sm font-bold text-slate-900">
              {streak} {streak === 1 ? "día" : "días"}
            </p>
            <p className="text-[11px] text-slate-500 font-medium">Racha activa</p>
          </div>
        </div>
      </div>

      {/* ZONE 1: TOP KPI SUMMARY STRIP */}
      <DashboardStats stats={stats} />

      {/* ZONE 2: PRIMARY INTERACTIVE WORKSPACE (Task List + Side Action Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Agenda Operativa</h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              Mostrando {filteredTasks.length} de {tasks.length} tarea(s)
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                {(
                  [
                    { key: "today", label: "Hoy" },
                    { key: "pending", label: "Pendientes" },
                    { key: "completed", label: "Completadas" },
                    { key: "all", label: "Todas" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      filter === tab.key
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                  aria-label="Filtrar por categoría"
                >
                  <option value="all">Todas las categorías</option>
                  <option value="trabajo">Trabajo</option>
                  <option value="salud">Salud / Entreno</option>
                  <option value="finanzas">Finanzas</option>
                  <option value="personal">Personal</option>
                </select>

                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                  aria-label="Ordenar tareas"
                >
                  <option value="priority">Orden: Prioridad</option>
                  <option value="due_date">Orden: Fecha límite</option>
                  <option value="recent">Orden: Recientes</option>
                </select>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por título o descripción..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {filteredTasks.length > 0 ? (
            <div className="max-h-[460px] overflow-y-auto pr-1">
              <TaskList
                tasks={filteredTasks}
                focusedTaskId={focusedTaskId}
                onDelete={removeTask}
                onToggle={toggleTask}
                onEdit={editTask}
                onFocusTask={(id) =>
                  setFocusedTaskId((prev) => (prev === id ? null : id))
                }
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-slate-200 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2.5">
                <ListTodo className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                No hay tareas en esta vista
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Ajusta los filtros activos o registra una nueva tarea desde el panel lateral.
              </p>
              {(filter !== "all" || categoryFilter !== "all" || search) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setCategoryFilter("all");
                    setSearch("");
                  }}
                  className="mt-3 px-3.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
                >
                  Ver todas las tareas
                </button>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <FocusTimerWidget
            pendingTasks={pendingTasks}
            selectedTaskId={focusedTaskId}
            onSelectTaskId={setFocusedTaskId}
            todayFocusMinutes={stats.today_focus_minutes ?? 0}
            onSessionComplete={(taskId, minutes) => logFocusSession(taskId, minutes)}
            isSaving={isLoggingFocus}
          />

          <section className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">Nueva Tarea</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Define prioridad, pilar y fecha objetivo.
              </p>
            </div>
            <TaskForm onCreate={addTask} />
          </section>
        </div>
      </div>

      {/* ZONE 3: HISTORICAL & ANALYTICAL VIEW */}
      <ProductivityActivityChart
        dailyActivity={stats.daily_activity ?? []}
        currentStreak={streak}
        todayFocusMinutes={stats.today_focus_minutes ?? 0}
        totalFocusMinutes={stats.total_focus_minutes ?? 0}
      />
    </div>
  );
}