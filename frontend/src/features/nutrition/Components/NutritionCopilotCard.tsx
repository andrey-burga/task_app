import React, { useState } from "react";
import { PlusCircle, RefreshCw, Sparkles, UtensilsCrossed } from "lucide-react";
import toast from "react-hot-toast";
import { parsePlanUpgradeError } from "../../../api/client";
import { useUpgradeModal } from "../../billing/UpgradeModalContext";
import {
  aiCopilotService,
  type MealSlot,
  type MealSuggestionsResponse,
  type SuggestedMealPlan,
} from "../../ai/services/aiCopilotService";
import type { NewMealInput } from "../hooks/useMeals";

interface NutritionCopilotCardProps {
  selectedDate: string;
  remainingCalories: number;
  remainingProtein: number;
  remainingCarbs: number;
  remainingFats: number;
  onAddSuggestedMeal: (input: NewMealInput) => void;
  onSelectMealSlot: (slot: MealSlot) => void;
}

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Desayuno",
  lunch: "Almuerzo",
  dinner: "Cena",
  snack: "Merienda",
};

export const NutritionCopilotCard: React.FC<NutritionCopilotCardProps> = ({
  selectedDate,
  remainingCalories,
  remainingProtein,
  remainingCarbs,
  remainingFats,
  onAddSuggestedMeal,
  onSelectMealSlot,
}) => {
  const { openUpgradeModal } = useUpgradeModal();
  const [preferredSlot, setPreferredSlot] = useState<MealSlot | "">("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MealSuggestionsResponse | null>(null);
  const [addedIndex, setAddedIndex] = useState<number | null>(null);

  const handleSuggestMeals = async () => {
    try {
      setLoading(true);
      setAddedIndex(null);
      const res = await aiCopilotService.suggestMeals({
        date: selectedDate,
        meal_type: preferredSlot || null,
      });
      setData(res);
    } catch (err: unknown) {
      const upgradeErr = parsePlanUpgradeError(err);
      if (upgradeErr) {
        openUpgradeModal({
          requiredPlan: upgradeErr.requiredPlan,
          feature: upgradeErr.feature || "ai_copilot_daily_limit",
          reason: upgradeErr.detail,
        });
        return;
      }
      const errorObj = err as { response?: { data?: { detail?: string } } };
      toast.error(
        errorObj.response?.data?.detail || "No se pudieron generar sugerencias de comidas."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLog = (suggestion: SuggestedMealPlan, idx: number) => {
    onAddSuggestedMeal({
      type: suggestion.meal_type,
      foods: suggestion.items.map((item) => ({
        foodId: item.food_id,
        grams: item.grams,
      })),
    });
    onSelectMealSlot(suggestion.meal_type);
    setAddedIndex(idx);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Copiloto Nutricional IA</h3>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Brecha restante hoy:{" "}
              <span className="font-semibold text-slate-700">
                {Math.max(0, Math.round(remainingCalories))} kcal
              </span>{" "}
              · P {Math.max(0, Math.round(remainingProtein))}g · C{" "}
              {Math.max(0, Math.round(remainingCarbs))}g · G{" "}
              {Math.max(0, Math.round(remainingFats))}g
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={preferredSlot}
            onChange={(e) => setPreferredSlot(e.target.value as MealSlot | "")}
            aria-label="Momento del día sugerido"
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="">Todos los bloques</option>
            <option value="breakfast">Desayuno</option>
            <option value="lunch">Almuerzo</option>
            <option value="dinner">Cena</option>
            <option value="snack">Merienda</option>
          </select>

          <button
            type="button"
            onClick={handleSuggestMeals}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Calculando menú...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{data ? "Nuevas sugerencias" : "Sugerir comidas para hoy"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl bg-slate-50 border border-slate-200/80 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && data && (
        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-700">
            <p>{data.summary}</p>
            <span className="text-[11px] font-medium text-slate-500 shrink-0">
              {data.source === "gemini" ? "Gemini IA" : "Cálculo Inteligente Kawsay"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.suggestions.map((sug, idx) => (
              <article
                key={`${sug.title}-${idx}`}
                className="border border-slate-200 rounded-xl p-4 bg-slate-50/40 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        {SLOT_LABELS[sug.meal_type]}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-0.5">{sug.title}</h4>
                    </div>
                    <span className="text-xs font-bold text-slate-800 bg-white border border-slate-200 px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                      {sug.totals.calories} kcal
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{sug.rationale}</p>

                  <ul className="space-y-1.5 border-t border-slate-200/70 pt-2.5">
                    {sug.items.map((item) => (
                      <li
                        key={`${sug.title}-${item.food_id}`}
                        className="flex items-center justify-between text-xs text-slate-700"
                      >
                        <span className="truncate pr-2 flex items-center gap-1.5">
                          <UtensilsCrossed className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{item.food_name}</span>
                        </span>
                        <span className="text-slate-500 font-medium tabular-nums shrink-0">
                          {item.grams}g · {item.calories} kcal
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 font-medium tabular-nums">
                    P: {sug.totals.protein}g · C: {sug.totals.carbs}g · G: {sug.totals.fats}g
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuickLog(sug, idx)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>
                      {addedIndex === idx ? "Agregado al registro" : "Agregar al registro de hoy"}
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
