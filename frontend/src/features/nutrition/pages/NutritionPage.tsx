import { useState, useMemo, useCallback, useDeferredValue } from "react";
import { Link } from "react-router-dom";
import { Calendar, Utensils, Pencil, Trash2, Check, X, Search } from "lucide-react";
import { useMeals } from "../hooks/useMeals";
import type { ConsumedFood, NewMealInput } from "../hooks/useMeals";
import FoodSearchForm from "../Components/FoodSearchForm";
import { NutritionCopilotCard } from "../Components/NutritionCopilotCard";
import { useProfile } from "../../profile/hooks/userProfiles";

const getFilterClass = (currentFilter: string, buttonFilter: string) => {
  const baseClass =
    "px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex-1 sm:flex-initial text-center cursor-pointer whitespace-nowrap";
  return currentFilter === buttonFilter
    ? `bg-white text-slate-900 shadow-xs ${baseClass}`
    : `text-slate-600 hover:text-slate-900 ${baseClass}`;
};

export default function MealsPage() {
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const localDate = new Date();
    const offset = localDate.getTimezoneOffset();
    const adjustedDate = new Date(localDate.getTime() - offset * 60 * 1000);
    return adjustedDate.toISOString().split("T")[0];
  });

  const { mealsByType, loading, stats, addMeal, deleteMeal, updateMeal } = useMeals(selectedDate);
  const { profile } = useProfile();

  const kcalGoal = profile?.calories_goal ?? 0;
  const proteinGoal = profile?.protein_goal ?? 0;
  const carbsGoal = profile?.carbs_goal ?? 0;
  const fatsGoal = profile?.fats_goal ?? 0;
  const kcalRestantes = kcalGoal - stats.calories;

  const caloriesPercent = kcalGoal > 0 ? (stats.calories / kcalGoal) * 100 : 0;
  const proteinPercent = proteinGoal > 0 ? (stats.protein / proteinGoal) * 100 : 0;
  const carbsPercent = carbsGoal > 0 ? (stats.carbs / carbsGoal) * 100 : 0;
  const fatsPercent = fatsGoal > 0 ? (stats.fats / fatsGoal) * 100 : 0;

  const [mealTypeFilter, setMealTypeFilter] = useState<"breakfast" | "lunch" | "dinner" | "snack">(
    "breakfast"
  );
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const MEAL_TRANSLATIONS: Record<"breakfast" | "lunch" | "dinner" | "snack", string> = {
    breakfast: "Desayuno",
    lunch: "Almuerzo",
    dinner: "Cena",
    snack: "Merienda",
  };

  interface MealViewItem {
    id: number;
    foodId: number;
    foodName: string;
    calories: number;
    grams: number;
    type: "breakfast" | "lunch" | "dinner" | "snack";
  }

  const [editingMeal, setEditingMeal] = useState<MealViewItem | null>(null);
  const deferredSearch = useDeferredValue(search);

  const meals = useMemo(() => {
    return Object.entries(mealsByType).flatMap(([type, meal]) =>
      meal.foods_consumed.map(
        (entry: ConsumedFood): MealViewItem => ({
          id: entry.id,
          foodId: entry.food_id,
          foodName: entry.food_name,
          calories: entry.calories,
          grams: entry.grams,
          type: type as "breakfast" | "lunch" | "dinner" | "snack",
        })
      )
    );
  }, [mealsByType]);

  const filteredMeals = useMemo(() => {
    const cleanSearch = deferredSearch.toLowerCase().trim();
    return meals.filter((meal) => {
      const matchesType = meal.type === mealTypeFilter;
      const matchesSearch = !cleanSearch || meal.foodName.toLowerCase().includes(cleanSearch);
      return matchesType && matchesSearch;
    });
  }, [meals, mealTypeFilter, deferredSearch]);

  const handleSaveMeal = useCallback(
    (mealInput: NewMealInput) => {
      if (editingMeal) {
        updateMeal({ mealEntryId: editingMeal.id, grams: mealInput.foods[0].grams });
        setEditingMeal(null);
      } else {
        addMeal(mealInput);
      }
    },
    [addMeal, updateMeal, editingMeal]
  );

  const handleConfirmDelete = useCallback(
    (id: number) => {
      if (editingMeal?.id === id) setEditingMeal(null);
      deleteMeal(id);
      setConfirmDeleteId(null);
    },
    [deleteMeal, editingMeal]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Registro Nutricional
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Controla calorías, macros diarios por gramos y apóyate en el Copiloto IA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
          <div className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Seleccionar fecha"
              className="text-xs font-semibold text-slate-700 bg-transparent outline-none cursor-pointer tabular-nums"
            />
          </div>

          <div className="bg-white border border-slate-200/80 px-4 py-2 rounded-xl flex items-center gap-2.5 tabular-nums">
            <Utensils className="w-4 h-4 text-emerald-600" />
            <span className={`text-xs font-bold ${kcalRestantes < 0 ? "text-rose-600" : "text-slate-900"}`}>
              {Math.round(kcalRestantes)} kcal restantes
            </span>
          </div>
        </div>
      </div>

      {kcalGoal === 0 && (
        <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-medium text-amber-900">
            Aún no has configurado tus metas calóricas y de macronutrientes.
          </p>
          <Link
            to="/profile-setup"
            className="text-xs font-semibold text-amber-900 bg-white border border-amber-300 px-3.5 py-1.5 rounded-xl hover:bg-amber-100 transition-colors self-start sm:self-auto"
          >
            Configurar objetivos
          </Link>
        </div>
      )}

      {/* ZONE 1: TOP KPI SUMMARY STRIP */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Calorías</span>
            <span className="text-slate-900">{Math.round(caloriesPercent)}%</span>
          </div>
          <p className="text-xl font-bold text-slate-900">
            {Math.round(stats.calories)}{" "}
            <span className="text-xs font-medium text-slate-400">/ {kcalGoal} kcal</span>
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full transition-all"
              style={{ width: `${Math.min(caloriesPercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Proteína</span>
            <span className="text-blue-700">{Math.round(proteinPercent)}%</span>
          </div>
          <p className="text-xl font-bold text-slate-900">
            {Math.round(stats.protein)}g{" "}
            <span className="text-xs font-medium text-slate-400">/ {proteinGoal}g</span>
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all"
              style={{ width: `${Math.min(proteinPercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Carbohidratos</span>
            <span className="text-teal-700">{Math.round(carbsPercent)}%</span>
          </div>
          <p className="text-xl font-bold text-slate-900">
            {Math.round(stats.carbs)}g{" "}
            <span className="text-xs font-medium text-slate-400">/ {carbsGoal}g</span>
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-teal-500 h-full transition-all"
              style={{ width: `${Math.min(carbsPercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Grasas</span>
            <span className="text-amber-600">{Math.round(fatsPercent)}%</span>
          </div>
          <p className="text-xl font-bold text-slate-900">
            {Math.round(stats.fats)}g{" "}
            <span className="text-xs font-medium text-slate-400">/ {fatsGoal}g</span>
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-amber-500 h-full transition-all"
              style={{ width: `${Math.min(fatsPercent, 100)}%` }}
            />
          </div>
        </div>
      </section>

      {/* ZONE 2: PRIMARY INTERACTIVE WORKSPACE (Main List + Side Action Form) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Meal Log */}
        <main className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Alimentos Consumidos</h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {filteredMeals.length} registro(s) en {MEAL_TRANSLATIONS[mealTypeFilter]}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
              {(["breakfast", "lunch", "dinner", "snack"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={getFilterClass(mealTypeFilter, filter)}
                  onClick={() => setMealTypeFilter(filter)}
                >
                  {MEAL_TRANSLATIONS[filter]}
                </button>
              ))}
            </div>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Filtrar alimento por nombre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="min-h-[280px] max-h-[380px] overflow-y-auto pr-1 space-y-2.5">
            {filteredMeals.length > 0 ? (
              filteredMeals.map((meal) => (
                <div
                  key={meal.id}
                  className={`flex items-center justify-between p-3.5 border rounded-xl transition-colors ${
                    editingMeal?.id === meal.id
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-slate-50/50 hover:bg-white border-slate-200/80"
                  }`}
                >
                  <div className="flex flex-col min-w-0 flex-1 pr-3">
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {meal.foodName}
                    </span>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                      <span>{MEAL_TRANSLATIONS[meal.type]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium tabular-nums">{meal.grams}g</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-slate-900 bg-white px-2.5 py-1 border border-slate-200/80 rounded-lg tabular-nums mr-1">
                      {meal.calories.toFixed(0)} kcal
                    </span>

                    {confirmDeleteId === meal.id ? (
                      <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-xl px-2 py-1">
                        <span className="text-[11px] font-semibold text-rose-700 mr-1">
                          ¿Eliminar?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(meal.id)}
                          aria-label="Confirmar eliminación"
                          className="p-1 text-rose-700 hover:bg-rose-100 rounded-lg cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          aria-label="Cancelar eliminación"
                          className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingMeal(meal)}
                          className="text-slate-400 hover:text-emerald-600 p-1.5 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="Editar gramos"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(meal.id)}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Eliminar alimento"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center min-h-[240px] text-slate-400 border border-dashed border-slate-200 rounded-2xl p-6 bg-slate-50/40">
                <Utensils className="w-7 h-7 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">
                  No hay alimentos en este bloque
                </p>
                <p className="text-xs text-slate-500 mt-1 text-center max-w-xs">
                  Selecciona otra fecha, cambia de momento del día o añade un alimento desde el panel lateral.
                </p>
              </div>
            )}
          </div>
        </main>

        {/* Side Action Panel */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 lg:sticky lg:top-24">
          <div className="mb-5 flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {editingMeal ? "Editar Alimento" : "Añadir Alimento"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {editingMeal ? "Modifica los gramos consumidos." : "Busca en el catálogo o crea uno nuevo."}
              </p>
            </div>
            {editingMeal && (
              <button
                type="button"
                onClick={() => setEditingMeal(null)}
                className="text-xs text-rose-600 font-semibold hover:underline cursor-pointer"
              >
                Cancelar
              </button>
            )}
          </div>
          <FoodSearchForm onAddMeal={handleSaveMeal} initialValues={editingMeal} />
        </aside>
      </div>

      {/* ZONE 3: ANALYTICAL / AI COPILOT */}
      <NutritionCopilotCard
        selectedDate={selectedDate}
        remainingCalories={kcalGoal - stats.calories}
        remainingProtein={proteinGoal - stats.protein}
        remainingCarbs={carbsGoal - stats.carbs}
        remainingFats={fatsGoal - stats.fats}
        onAddSuggestedMeal={(mealInput) => addMeal(mealInput)}
        onSelectMealSlot={(slot) => setMealTypeFilter(slot)}
      />
    </div>
  );
}