import { useState, useMemo } from "react"
import { useTasks } from "../hooks/useTasks"
import TaskList from "../components/TaskList"
import TaskForm from "../components/TaskForm"
import DashboardStats from "../../dashboard/components/DashboardStats"

export default function TasksPage() {
    const {
        tasks,
        loading,
        stats,
        addTask,
        removeTask,
        toggleTask,
        editTask
    } = useTasks()

    const [filter, setFilter] = useState<"all" | "pending" | "completed">("all")
    const [search, setSearch] = useState("")

    // Filtro y búsqueda de tareas
    const filteredTasks = useMemo(() => {
        // Aseguramos que 'tasks' sea un array. Si viene null, undefined u objeto, usamos []
        const safeTasks = Array.isArray(tasks) ? tasks : [];

        return safeTasks.filter(task => {
            const matchesFilter =
                filter === "all"
                    ? true
                    : filter === "pending"
                        ? !task.completed
                        : task.completed;

            // El operador ?. evitará fallos si por alguna razón el título viene vacío
            const matchesSearch = (task.title || "")
                .toLowerCase()
                .includes(search.toLowerCase());

            return matchesFilter && matchesSearch;
        });
    }, [tasks, filter, search]);

    const getFilterClass = (buttonFilter: "all" | "pending" | "completed") => {
        const baseClass = "px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ease-in-out flex-1 sm:flex-initial text-center"
        return filter === buttonFilter
            ? `${baseClass} bg-indigo-600 text-white shadow-sm shadow-indigo-200`
            : `${baseClass} text-gray-500 hover:text-gray-900 hover:bg-gray-100`
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center space-y-3">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <h1 className="text-sm font-medium text-gray-500 animate-pulse">Cargando tus tareas...</h1>
                </div>
            </div>
        )
    }

    const racha = stats?.current_streak || 0

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Cabecera de la página */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200/80 pb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
                            Mis Tareas
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Organiza tu día, gestiona tus pendientes y mantén el enfoque.
                        </p>
                    </div>

                    {/* Racha */}
                    {racha > 0 && (
                        <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-sm flex items-center space-x-3 self-start sm:self-center">
                            <div className="relative flex items-center justify-center bg-amber-50 p-2 rounded-xl">
                                <span className="text-xl">🔥</span>
                            </div>
                            <div>
                                <p className="text-sm font-extrabold text-gray-900">
                                    {racha} {racha === 1 ? 'día' : 'días'}
                                </p>
                                <p className="text-[11px] text-gray-400 font-medium">¡Racha activa, sigue así!</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* 📊 SECCIÓN DE INFORMACIÓN: Resumen rápido en la parte superior */}
                {stats && (
                    <div className="bg-white/50 backdrop-blur-sm p-1 rounded-3xl border border-gray-200/50">
                        <DashboardStats stats={stats} />
                    </div>
                )}


                {/* Grid Principal corregido: Eliminamos items-start para que hereden la misma altura */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 ">

                    {/* 📝 Tarjeta de Nueva Tarea (Izquierda) */}
                    <section className="md:col-span-1 md:sticky md:top-6 h-full">
                        <div className="bg-white rounded-2xl border border-gray-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 h-full flex flex-col justify-between">
                            <div>
                                <div className="mb-5">
                                    <h3 className="text-sm font-bold text-gray-800">Nueva Tarea</h3>
                                    <p className="text-xs text-gray-400 mt-0.5">Organiza tu día en un segundo.</p>
                                </div>
                                <TaskForm onCreate={addTask} />
                            </div>
                            {/* Un pequeño footer o espacio libre mantiene el equilibrio visual si el formulario es corto */}
                        </div>
                    </section>

                    {/* 📋 Tarjeta de Lista de Pendientes (Derecha) */}
                    <main className="md:col-span-2 bg-white rounded-2xl border border-gray-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full justify-between space-y-6">
                        <div className="flex-1 flex flex-col space-y-6">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                <div className="flex items-center space-x-2">
                                    <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                                        Tu Lista de Pendientes
                                    </h2>
                                </div>
                                <span className="px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-full">
                                    {filteredTasks.length} tareas
                                </span>
                            </div>

                            {/* Buscador */}
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Buscar tarea por título..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 placeholder-gray-400 text-gray-700 outline-none"
                                />
                            </div>

                            {/* Filtros */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 p-2 rounded-xl border border-gray-100">
                                <div className="flex gap-1 w-full sm:w-auto">
                                    <button className={getFilterClass("all")} onClick={() => setFilter("all")}>Todas</button>
                                    <button className={getFilterClass("pending")} onClick={() => setFilter("pending")}>Pendientes</button>
                                    <button className={getFilterClass("completed")} onClick={() => setFilter("completed")}>Completadas</button>
                                </div>
                                <span className="text-xs font-medium text-gray-400 px-2 text-center sm:text-right">
                                    {search ? `Encontradas: ${filteredTasks.length}` : `Mostrando: ${filteredTasks.length} de ${tasks.length}`}
                                </span>
                            </div>

                            {/* Listado con scroll interno controlado para que no deforme la tarjeta */}
                            <div className="overflow-y-auto pr-1 flex-1 min-h-[180px] max-h-[200px]">
                                {filteredTasks.length > 0 ? (
                                    <TaskList
                                        tasks={filteredTasks}
                                        onDelete={removeTask}
                                        onToggle={toggleTask}
                                        onEdit={editTask}
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-gray-400 border-2 border-dashed border-gray-100 rounded-2xl p-4">
                                        <svg className="w-8 h-8 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                        <p className="text-sm font-medium text-gray-500">No se encontraron tareas</p>
                                        <p className="text-xs text-gray-400">Prueba cambiando el filtro o tu búsqueda.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>


            </div>
        </div>
    )
}