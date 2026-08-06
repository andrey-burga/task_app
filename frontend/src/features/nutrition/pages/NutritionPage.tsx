import { useState, useMemo, useCallback, useDeferredValue } from "react"
import { useMeals } from "../hooks/useMeals"
import type { ConsumedFood, NewMealInput } from "../hooks/useMeals"
import FoodSearchForm from "../Components/FoodSearchForm"
import { useProfile } from "../../profile/hooks/userProfiles"

const getFilterClass = (currentFilter: string, buttonFilter: string) => {
    const baseClass = "px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ease-in-out flex-1 sm:flex-initial text-center capitalize"
    return currentFilter === buttonFilter
        ? `bg-emerald-600 text-white shadow-sm shadow-emerald-200 ${baseClass}`
        : `text-gray-500 hover:text-gray-900 hover:bg-gray-100 ${baseClass}`
}

export default function MealsPage() {
    const [selectedDate, setSelectedDate] = useState<string>(
        () => {
            const localDate = new Date();
            const offset = localDate.getTimezoneOffset();
            const adjustedDate = new Date(localDate.getTime() - (offset * 60 * 1000));
            return adjustedDate.toISOString().split('T')[0];
        }
    );

    const { mealsByType, loading, stats, addMeal, deleteMeal, updateMeal } = useMeals(selectedDate)
    const { profile } = useProfile()

    const kcalGoal = profile?.calories_goal ?? 0
    const proteinGoal = profile?.protein_goal ?? 0
    const carbsGoal = profile?.carbs_goal ?? 0
    const fatsGoal = profile?.fats_goal ?? 0
    const kcalRestantes = kcalGoal - stats.calories
    
    const caloriesPercent =
        kcalGoal > 0
            ? (stats.calories / kcalGoal) * 100
            : 0

    const proteinPercent =
        proteinGoal > 0
            ? (stats.protein / proteinGoal) * 100
            : 0

    const carbsPercent =
        carbsGoal > 0
            ? (stats.carbs / carbsGoal) * 100
            : 0

    const fatsPercent =
        fatsGoal > 0
            ? (stats.fats / fatsGoal) * 100
            : 0

    const [mealTypeFilter, setMealTypeFilter] = useState<"breakfast" | "lunch" | "dinner" | "snack">("breakfast")
    const [search, setSearch] = useState("")
    const MEAL_TRANSLATIONS: Record<"breakfast" | "lunch" | "dinner" | "snack", string> = {
        breakfast: "Desayuno",
        lunch: "Almuerzo",
        dinner: "Cena",
        snack: "Merienda"
    };
    
    interface MealViewItem {
        id: number
        foodId: number
        foodName: string
        calories: number
        grams: number
        type: "breakfast" | "lunch" | "dinner" | "snack"
    }

    const [editingMeal, setEditingMeal] = useState<MealViewItem | null>(null)

    const deferredSearch = useDeferredValue(search)

    const meals = useMemo(() => {
        return Object.entries(mealsByType).flatMap(([type, meal]) =>
            meal.foods_consumed.map((entry: ConsumedFood): MealViewItem => ({
                id: entry.id,        
                foodId: entry.id,
                foodName: entry.food_name,
                calories: entry.calories,
                grams: entry.grams,
                type: type as "breakfast" | "lunch" | "dinner" | "snack"
            }))
        )
    }, [mealsByType])

    const filteredMeals = useMemo(() => {
        const cleanSearch = deferredSearch.toLowerCase().trim()
        return meals.filter(meal => {
            const matchesType = meal.type === mealTypeFilter
            const matchesSearch = !cleanSearch || meal.foodName.toLowerCase().includes(cleanSearch)
            return matchesType && matchesSearch
        })
    }, [meals, mealTypeFilter, deferredSearch])

    const handleSaveMeal = useCallback((mealInput: NewMealInput) => {
        if (editingMeal) {
            updateMeal({ mealEntryId: editingMeal.id, grams: mealInput.foods[0].grams })
            setEditingMeal(null)
        } else {
            addMeal(mealInput)
        }
    }, [addMeal, updateMeal, editingMeal])

    const handleDeleteMeal = useCallback((id: number) => {
        if (window.confirm("¿Estás seguro de que deseas eliminar este alimento?")) {
            if (editingMeal?.id === id) setEditingMeal(null)
            deleteMeal(id)
        }
    }, [deleteMeal, editingMeal])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center space-y-3">
                    <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <h1 className="text-sm font-medium text-gray-500 animate-pulse">Analizando tu nutrición...</h1>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Cabecera */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200/80 pb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
                            Registro de Alimentos
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Controla tus calorías, macros y mantén un estilo de vida saludable.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
                        <div className="relative bg-white border border-gray-200 rounded-2xl px-3 py-2 shadow-sm flex items-center space-x-2">
                            <span className="text-sm">📅</span>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="text-xs font-bold text-gray-700 bg-transparent outline-none cursor-pointer focus:text-emerald-600"
                            />
                        </div>

                        <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-sm flex items-center space-x-3">
                            <div className="relative flex items-center justify-center bg-emerald-50 p-2 rounded-xl">
                                <span className="text-xl">🥗</span>
                            </div>
                            <p
                                className={`text-sm font-extrabold ${kcalRestantes < 0
                                    ? "text-red-600"
                                    : "text-gray-900"
                                    }`}
                            >
                                {Math.round(kcalRestantes)} kcal
                            </p>

                            <p className="text-[11px] text-gray-400 font-medium">
                                de {kcalGoal} kcal
                            </p>

                            <p className="text-[11px] text-gray-400 font-medium">
                                restantes hoy
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">

                    {/* Formulario */}
                    <section className="md:col-span-1 md:sticky md:top-6 h-fit">
                        <div className="bg-white rounded-2xl border border-gray-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300">
                            <div className="mb-5 flex justify-between items-center">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-800">
                                        {editingMeal ? "Editar Alimento" : "Añadir Alimento"}
                                    </h3>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        {editingMeal ? "Modifica los gramos consumidos." : "Introduce lo que has consumido."}
                                    </p>
                                </div>
                                {editingMeal && (
                                    <button
                                        onClick={() => setEditingMeal(null)}
                                        className="text-[11px] text-red-500 font-bold hover:underline"
                                    >
                                        Cancelar
                                    </button>
                                )}
                            </div>
                            <FoodSearchForm
                                onAddMeal={handleSaveMeal}
                                initialValues={editingMeal} 
                            />
                        </div>
                    </section>

                    {/* Lista y Filtros */}
                    <main className="md:col-span-2 bg-white rounded-2xl border border-gray-200/60 p-6  shadow-sm hover:shadow-md transition-all duration-300 space-y-6">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 ">
                            <div className="flex items-center space-x-2">
                                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                                    Alimentos Consumidos
                                </h2>
                            </div>
                            <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-600 rounded-full">
                                {filteredMeals.length} registros
                            </span>
                        </div>

                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Buscar alimento por nombre..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 placeholder-gray-400 text-gray-700 outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap gap-1 bg-gray-50 p-2 rounded-xl border border-gray-100">
                            {(["breakfast", "lunch", "dinner", "snack"] as const).map((filter) => (
                                <button
                                    key={filter}
                                    className={getFilterClass(mealTypeFilter, filter)}
                                    onClick={() => setMealTypeFilter(filter)}
                                >
                                    {MEAL_TRANSLATIONS[filter]}
                                </button>
                            ))}
                        </div>

                        {/* Contenedor de la Lista */}
                        <div className="h-[290px] overflow-y-auto pr-1 space-y-2.5 scrollbar-thin">
                            {filteredMeals.length > 0 ? (
                                filteredMeals.map((meal) => (
                                    <div
                                        key={meal.id}
                                        className={`flex items-center justify-between p-3.5 border rounded-xl transition-all duration-150 hover:shadow-sm group ${editingMeal?.id === meal.id
                                            ? 'bg-emerald-50/50 border-emerald-200'
                                            : 'bg-gray-50/40 hover:bg-white border-gray-100'
                                            }`}
                                    >
                                        <div className="flex flex-col min-w-0 flex-1 pr-3">
                                            <span className="text-sm font-bold text-gray-800 truncate">{meal.foodName}</span>
                                            <div className="flex items-center space-x-2 mt-0.5">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                                                    {MEAL_TRANSLATIONS[meal.type as keyof typeof MEAL_TRANSLATIONS]}
                                                </span>
                                                <span className="text-[11px] text-gray-400 font-semibold">
                                                    {meal.grams}g
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-1.5 shrink-0">
                                            <span className="text-xs font-black text-gray-600 bg-white px-3 py-1.5 border border-gray-100 rounded-xl shadow-xs mr-1.5">
                                                {meal.calories.toFixed(0)} kcal
                                            </span>

                                            {/* Botón de Editar */}
                                            <button
                                                onClick={() => setEditingMeal(meal)}
                                                className="text-gray-400 hover:text-emerald-600 p-1.5 rounded-lg hover:bg-emerald-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                title="Editar gramos"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>

                                            {/* Botón de Eliminar */}
                                            <button
                                                onClick={() => handleDeleteMeal(meal.id)}
                                                className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                title="Eliminar alimento"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.993-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center min-h-[220px] text-gray-400 border-2 border-dashed border-gray-200/70 rounded-2xl p-4 bg-gray-50/30">
                                    <svg className="w-8 h-8 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                    <p className="text-sm font-bold text-gray-500">No hay alimentos registrados</p>
                                    <p className="text-xs text-gray-400 mt-0.5 text-center max-w-[280px]">
                                        Intenta seleccionando otra fecha en el calendario o añade un nuevo plato para el día elegido.
                                    </p>
                                </div>
                            )}
                        </div>
                    </main>
                </div>
                
                {/* Objetivos Nutricionales */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-800 mb-5">
                        Objetivos Nutricionales
                    </h3>

                    <div className="space-y-5">
                        {/* Calorías */}
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span>Calorías</span>
                                <span>
                                    {Math.round(stats.calories)} / {kcalGoal}
                                </span>
                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                    className="bg-emerald-500 h-3 rounded-full transition-all"
                                    style={{
                                        width: `${Math.min(caloriesPercent, 100)}%`
                                    }}
                                />
                            </div>
                        </div>

                        {/* Proteína */}
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span>Proteína</span>
                                <span>
                                    {Math.round(stats.protein)}g / {proteinGoal}g
                                </span>
                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                    className="bg-blue-500 h-3 rounded-full transition-all"
                                    style={{
                                        width: `${Math.min(proteinPercent, 100)}%`
                                    }}
                                />
                            </div>
                        </div>

                        {/* Carbs */}
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span>Carbohidratos</span>
                                <span>
                                    {Math.round(stats.carbs)}g / {carbsGoal}g
                                </span>
                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                    className="bg-yellow-500 h-3 rounded-full transition-all"
                                    style={{
                                        width: `${Math.min(carbsPercent, 100)}%`
                                    }}
                                />
                            </div>
                        </div>

                        {/* Grasas */}
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span>Grasas</span>
                                <span>
                                    {Math.round(stats.fats)}g / {fatsGoal}g
                                </span>
                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                    className="bg-red-500 h-3 rounded-full transition-all"
                                    style={{
                                        width: `${Math.min(fatsPercent, 100)}%`
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}