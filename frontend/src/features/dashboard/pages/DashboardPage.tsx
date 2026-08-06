import { useState, useMemo, useDeferredValue } from "react"
import { useTasks } from "../../tasks/hooks/useTasks"
import { useMeals } from "../../nutrition/hooks/useMeals"
import { useProfile } from "../../profile/hooks/userProfiles"

import TaskList from "../../tasks/components/TaskList"
import DashboardStatsCombined from "../components/DashboardStatsCombined"
import type { Task } from "../../../types/task"
import type { ConsumedFood } from "../../nutrition/hooks/useMeals"

export default function DashboardPage() {
    // 1. Inicialización de Fechas y Estados
    const [selectedDate, setSelectedDate] = useState<string>(
        () => {
            const localDate = new Date();
            const offset = localDate.getTimezoneOffset();
            const adjustedDate = new Date(localDate.getTime() - (offset * 60 * 1000));
            return adjustedDate.toISOString().split('T')[0];
        }
    );
    const [taskSearch, setTaskSearch] = useState("")
    const [mealSearch, setMealSearch] = useState("")

    const deferredTaskSearch = useDeferredValue(taskSearch)
    const deferredMealSearch = useDeferredValue(mealSearch)

    const [mealTypeFilter, setMealTypeFilter] = useState<"breakfast" | "lunch" | "dinner" | "snack">("breakfast")

    // 2. Consumo de Hooks
    const { tasks, loading: tasksLoading, stats: taskStats, removeTask, toggleTask, editTask } = useTasks()
    const { mealsByType, loading: mealsLoading, stats: mealStats } = useMeals(selectedDate)
    const { profile } = useProfile()

    const labelMap: Record<string, string> = {
        breakfast: "🍳 Desayuno",
        lunch: "🍗 Almuerzo",
        dinner: "🥩 Cena",
        snack: "🍌 Snack"
    };

    // 3. Cálculos de Objetivos Nutricionales
    const goals = useMemo(() => {
        const kcalGoal = profile?.calories_goal ?? 0
        const kcalRestantes = kcalGoal - mealStats.calories
        return {
            kcalGoal,
            kcalRestantes,
            proteinGoal: profile?.protein_goal ?? 0,
            carbsGoal: profile?.carbs_goal ?? 0,
            fatsGoal: profile?.fats_goal ?? 0,
            caloriesPercent: kcalGoal > 0 ? (mealStats.calories / kcalGoal) * 100 : 0
        }
    }, [profile, mealStats])

    // 4. Procesamiento y Filtrado de Datos
    const filteredTasks = useMemo(() => {
        return tasks.filter((task: Task) =>
            task.title.toLowerCase().includes(deferredTaskSearch.toLowerCase().trim())
        )
    }, [tasks, deferredTaskSearch])

const mealsFlatList = useMemo(() => {
        return Object.entries(mealsByType).flatMap(([type, meal]) =>
            meal.foods_consumed.map((entry: ConsumedFood) => ({
                id: entry.id,
                foodId: entry.food_id,
                foodName: entry.food_name,
                calories: entry.calories,
                grams: entry.grams,
                type
            }))
        )
    }, [mealsByType])

    const filteredMeals = useMemo(() => {
        const cleanSearch = deferredMealSearch.toLowerCase().trim()
        return mealsFlatList.filter(meal => {
            const matchesType = meal.type.toLowerCase() === mealTypeFilter.toLowerCase()
            const matchesSearch = !cleanSearch || meal.foodName.toLowerCase().includes(cleanSearch)
            return matchesType && matchesSearch
        })
    }, [mealsFlatList, deferredMealSearch, mealTypeFilter])

    // 5. Pantalla de Carga
    if (tasksLoading || mealsLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center space-y-3">
                    <div className="w-9 h-9 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest animate-pulse">Sincronizando tu ecosistema...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100/50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* ─── ENCABEZADO ─── */}
                <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200/60 pb-6 gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tight sm:text-3xl">Mi Día</h1>
                        <p className="text-xs text-gray-400 mt-1 font-medium">Visualiza tu rendimiento físico y productividad en tiempo real.</p>
                    </div>

                    <div className="bg-white border border-gray-200/80 rounded-xl px-3 py-2 shadow-xs flex items-center space-x-2 self-start sm:self-center">
                        <span className="text-sm">📅</span>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="text-xs font-bold text-gray-700 bg-transparent outline-none cursor-pointer focus:text-indigo-600"
                        />
                    </div>
                </header>

                {/* ─── PANEL DE STATS CONSOLIDADO ─── */}
                <DashboardStatsCombined taskStats={taskStats} mealStats={mealStats} goals={goals} />

                {/* ─── CUERPO PRINCIPAL ─── */}
                {/* CORRECCIÓN: Se eliminó mx-h-[300px] y se controlan las alturas internamente de forma limpia */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    {/* COLUMNA IZQUIERDA: NUTRICIÓN (2/3) */}
                    <main className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/70 shadow-xs p-6 space-y-6 flex flex-col h-full justify-between">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Alimentación ({filteredMeals.length})</h2>
                            <input
                                type="text"
                                placeholder="Buscar alimento..."
                                value={mealSearch}
                                onChange={(e) => setMealSearch(e.target.value)}
                                className="w-48 px-3 py-1.5 bg-gray-50 border border-gray-200/70 rounded-lg text-[11px] focus:bg-white transition-all outline-none text-gray-700"
                            />
                        </div>

                        <div className="flex flex-wrap gap-1 bg-gray-50/80 p-1.5 rounded-xl border border-gray-100/80">
                            {(["breakfast", "lunch", "dinner", "snack"] as const).map((filter) => {
                                const isActive = mealTypeFilter === filter
                                return (
                                    <button
                                        key={filter}
                                        onClick={() => setMealTypeFilter(filter)}
                                        className={`flex-1 py-1.5 px-2 text-[11px] font-bold rounded-lg transition-colors duration-200 border ${isActive
                                            ? "bg-white text-emerald-600 shadow-sm border-gray-200/40"
                                            : "text-gray-400 hover:text-gray-600 border-transparent bg-transparent"
                                            }`}
                                    >
                                        {labelMap[filter] || filter}
                                    </button>
                                )
                            })}
                        </div>

                        <div className="max-h-[260px] overflow-y-auto pr-1 space-y-2 min-h-[260px]">
                            {filteredMeals.length > 0 ? (
                                filteredMeals.map((meal) => (
                                    <div key={meal.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl bg-gray-50/30 hover:bg-white transition-all">
                                        <div>
                                            <p className="text-xs font-bold text-gray-800">{meal.foodName}</p>
                                            <p className="text-[10px] text-gray-400 font-medium capitalize">{meal.type} • {meal.grams}g</p>
                                        </div>
                                        <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">
                                            {Math.round(meal.calories)} kcal
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <EmptyState message="No se encontraron alimentos para esta categoría." />
                            )}
                        </div>
                    </main>

                    {/* COLUMNA DERECHA: TAREAS (1/3) */}
                    <aside className="bg-white rounded-2xl border border-gray-200/70 shadow-xs p-6 space-y-6 flex flex-col h-full justify-between">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Tareas de Hoy ({filteredTasks.length})</h2>
                        </div>

                        <input
                            type="text"
                            placeholder="Filtrar tareas..."
                            value={taskSearch}
                            onChange={(e) => setTaskSearch(e.target.value)}
                            className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200/70 rounded-lg text-[11px] focus:bg-white transition-all outline-none text-gray-700"
                        />

                        {/* CORRECCIÓN: Contenedor aislado con min-height estricto para evitar saltos visuales al editar */}
                        <div className="max-h-[260px] min-h-[260px] overflow-y-auto transition-all duration-200 pr-1">
                            {filteredTasks.length > 0 ? (
                                <TaskList
                                    tasks={filteredTasks}
                                    onDelete={removeTask}
                                    onToggle={toggleTask}
                                    onEdit={editTask}
                                />
                            ) : (
                                <EmptyState message="No hay tareas pendientes." />
                            )}
                        </div>
                    </aside>

                </div>
            </div>
        </div>
    )
}

function EmptyState({ message }: { message: string }) {
    return (
        <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl h-full flex items-center justify-center">
            <p className="text-xs font-medium">{message}</p>
        </div>
    )
}