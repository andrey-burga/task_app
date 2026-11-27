import { api } from "../../../api/client";

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface SuggestedMealItem {
  food_id: number;
  food_name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface SuggestedMealPlan {
  title: string;
  meal_type: MealSlot;
  rationale: string;
  items: SuggestedMealItem[];
  totals: MacroTotals;
}

export interface MealSuggestionsResponse {
  summary: string;
  source: "gemini" | "deterministic";
  remaining_macros: MacroTotals;
  suggestions: SuggestedMealPlan[];
}

export interface DailyFocusBlock {
  period: "Mañana" | "Tarde" | "Cierre";
  time_window: string;
  focus_minutes: number;
  task_id: number | null;
  title: string;
  rationale: string;
  energy_tip: string;
}

export interface DailyPlanResponse {
  overview: string;
  energy_strategy: string;
  source: "gemini" | "deterministic";
  blocks: DailyFocusBlock[];
}

export const aiCopilotService = {
  suggestMeals: async (params: {
    date: string;
    meal_type?: MealSlot | "" | null;
    preference?: string;
  }): Promise<MealSuggestionsResponse> => {
    const res = await api.post<MealSuggestionsResponse>("/ai/suggest-meals", {
      date: params.date,
      meal_type: params.meal_type || undefined,
      preference: params.preference || undefined,
    });
    return res.data;
  },

  planDay: async (date?: string): Promise<DailyPlanResponse> => {
    const res = await api.post<DailyPlanResponse>("/ai/plan-day", {
      date: date || undefined,
    });
    return res.data;
  },
};
