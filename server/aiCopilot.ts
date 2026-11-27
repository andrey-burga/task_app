import { GoogleGenAI, ThinkingLevel, Type, type Schema } from "@google/genai";
import type {
  AssessmentRecord,
  AssessmentResultRecord,
  FoodRecord,
  TaskRecord,
  UserProfileRecord,
} from "./store.js";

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
  fallback_reason?: string;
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
  fallback_reason?: string;
  blocks: DailyFocusBlock[];
}

export interface SuggestMealsInput {
  profile: UserProfileRecord | null;
  consumedToday: MacroTotals;
  foods: FoodRecord[];
  latestResult: AssessmentResultRecord | null;
  preferredMealType?: MealSlot | null;
  preferenceNote?: string | null;
}

export interface PlanDayInput {
  profile: UserProfileRecord | null;
  pendingTasks: TaskRecord[];
  consumedToday: MacroTotals;
  latestAssessment: AssessmentRecord | null;
  latestResult: AssessmentResultRecord | null;
  todayFocusMinutes: number;
}

export class AiCopilotUpstreamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiCopilotUpstreamError";
  }
}

function round1(val: number): number {
  return Number(Math.max(0, val).toFixed(1));
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.CUSTOM_GEMINI_API_KEY || process.env.GEMINI_API_KEY)?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const MODEL_ATTEMPTS = [
  { model: "gemini-4-hydrogen", thinkingLevel: ThinkingLevel.LOW },
  { model: "gemini-3.1-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
] as const;

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateJsonWithFallback(
  ai: GoogleGenAI,
  contents: string,
  responseSchema: Schema
): Promise<string> {
  const errors: string[] = [];
  for (const attempt of MODEL_ATTEMPTS) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents,
          config: {
            thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
            responseMimeType: "application/json",
            responseSchema,
          },
        }),
        10000,
        attempt.model
      );
      if (response.text) {
        return response.text;
      }
      errors.push(`${attempt.model}: empty response`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${attempt.model}: ${msg}`);
      const lower = msg.toLowerCase();
      // Abort early if API key itself is invalid/unauthorized
      if (lower.includes("api_key_invalid") || lower.includes("permission_denied")) {
        break;
      }
    }
  }
  throw new Error(errors.join(" | "));
}

function computeRemainingMacros(
  profile: UserProfileRecord | null,
  consumedToday: MacroTotals
): MacroTotals {
  const targetCalories = profile?.calories_goal ?? 2200;
  const targetProtein = profile?.protein_goal ?? 140;
  const targetCarbs = profile?.carbs_goal ?? 240;
  const targetFats = profile?.fats_goal ?? 65;

  return {
    calories: Math.round(Math.max(0, targetCalories - consumedToday.calories)),
    protein: round1(Math.max(0, targetProtein - consumedToday.protein)),
    carbs: round1(Math.max(0, targetCarbs - consumedToday.carbs)),
    fats: round1(Math.max(0, targetFats - consumedToday.fats)),
  };
}

function normalizeMealSlot(raw: string | undefined | null): MealSlot {
  if (raw === "breakfast" || raw === "lunch" || raw === "dinner" || raw === "snack") {
    return raw;
  }
  return "dinner";
}

function hydrateFoodItem(food: FoodRecord, rawGrams: number): SuggestedMealItem {
  const grams = Math.min(800, Math.max(10, Math.round(rawGrams / 5) * 5));
  const factor = grams / 100;
  return {
    food_id: food.id,
    food_name: food.name,
    grams,
    calories: Math.round(food.calories_per_100g * factor),
    protein: round1(food.protein_per_100g * factor),
    carbs: round1(food.carbs_per_100g * factor),
    fats: round1(food.fats_per_100g * factor),
  };
}

function sumSuggestionTotals(items: SuggestedMealItem[]): MacroTotals {
  return items.reduce<MacroTotals>(
    (acc, item) => ({
      calories: Math.round(acc.calories + item.calories),
      protein: round1(acc.protein + item.protein),
      carbs: round1(acc.carbs + item.carbs),
      fats: round1(acc.fats + item.fats),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );
}

function buildDeterministicMeals(
  input: SuggestMealsInput,
  remaining: MacroTotals
): MealSuggestionsResponse {
  const foodById = new Map(input.foods.map((f) => [f.id, f]));
  const pickFood = (preferredIds: number[], fallbackIdx: number): FoodRecord | undefined => {
    for (const id of preferredIds) {
      const found = foodById.get(id);
      if (found) return found;
    }
    return input.foods[fallbackIdx % Math.max(1, input.foods.length)];
  };

  // Determine scaling factor relative to a standard 500 kcal meal so portions fit the user's real gap
  const effectiveCalGap = remaining.calories >= 180 ? remaining.calories : 450;
  const scale = Math.min(1.4, Math.max(0.55, effectiveCalGap / 700));
  const proteinGapHeavy = remaining.protein >= 30;

  const templates: Array<{
    title: string;
    meal_type: MealSlot;
    rationale: string;
    specs: Array<{ preferredIds: number[]; fallbackIdx: number; baseGrams: number }>;
  }> = [
    {
      title: "Bol Proteico de Recuperación",
      meal_type: "dinner",
      rationale: proteinGapHeavy
        ? `Prioriza proteína magra y carbohidratos complejos para cubrir ${Math.round(remaining.protein)}g de proteína restante.`
        : "Combinación equilibrada de fácil digestión para cerrar tus requerimientos nocturnos.",
      specs: [
        { preferredIds: [6, 1, 15], fallbackIdx: 0, baseGrams: 160 },
        { preferredIds: [18, 3, 17], fallbackIdx: 2, baseGrams: 150 },
        { preferredIds: [10, 9], fallbackIdx: 9, baseGrams: 120 },
      ],
    },
    {
      title: "Desayuno Energético de Avena y Huevo",
      meal_type: "breakfast",
      rationale: "Aporta liberación sostenida de energía para bloques de enfoque matutinos.",
      specs: [
        { preferredIds: [5, 11], fallbackIdx: 4, baseGrams: 60 },
        { preferredIds: [4, 13], fallbackIdx: 3, baseGrams: 120 },
        { preferredIds: [7, 24], fallbackIdx: 6, baseGrams: 100 },
      ],
    },
    {
      title: "Almuerzo Balanceado ISAK",
      meal_type: "lunch",
      rationale: "Optimizado para sostener masa magra y mantener estabilidad glucémica durante la tarde.",
      specs: [
        { preferredIds: [1, 14, 23], fallbackIdx: 0, baseGrams: 180 },
        { preferredIds: [17, 2, 16], fallbackIdx: 1, baseGrams: 170 },
        { preferredIds: [9, 21], fallbackIdx: 8, baseGrams: 60 },
      ],
    },
    {
      title: "Merienda Alta en Proteína y Grasas Buenas",
      meal_type: "snack",
      rationale: "Colación práctica para evitar ansiedad y completar grasas saludables y proteína.",
      specs: [
        { preferredIds: [13, 22, 12], fallbackIdx: 12, baseGrams: 180 },
        { preferredIds: [20], fallbackIdx: 19, baseGrams: 25 },
        { preferredIds: [24, 8], fallbackIdx: 7, baseGrams: 90 },
      ],
    },
  ];

  const orderedTemplates = input.preferredMealType
    ? [
        ...templates.filter((t) => t.meal_type === input.preferredMealType),
        ...templates.filter((t) => t.meal_type !== input.preferredMealType),
      ]
    : templates;

  const suggestions: SuggestedMealPlan[] = orderedTemplates
    .slice(0, 4)
    .map((tpl) => {
      const items: SuggestedMealItem[] = [];
      for (const spec of tpl.specs) {
        const food = pickFood(spec.preferredIds, spec.fallbackIdx);
        if (!food) continue;
        if (items.some((i) => i.food_id === food.id)) continue;
        const adjustedScale = tpl.meal_type === "snack" ? Math.min(1.1, scale) : scale;
        items.push(hydrateFoodItem(food, spec.baseGrams * adjustedScale));
      }
      return {
        title: tpl.title,
        meal_type: tpl.meal_type,
        rationale: tpl.rationale,
        items,
        totals: sumSuggestionTotals(items),
      };
    })
    .filter((s) => s.items.length > 0);

  const goalLabel = input.profile?.goal ? `objetivo ${input.profile.goal}` : "metas nutricionales";
  const summary =
    remaining.calories > 0
      ? `Te faltan ${remaining.calories} kcal (${remaining.protein}g P, ${remaining.carbs}g C, ${remaining.fats}g G) para completar tu ${goalLabel}. Aquí tienes ${suggestions.length} opciones calculadas con el catálogo Kawsay.`
      : `Ya alcanzaste tu meta calórica diaria. Estas opciones ligeras priorizan proteína y micronutrientes según tu ${goalLabel}.`;

  return {
    summary,
    source: "deterministic",
    remaining_macros: remaining,
    suggestions,
  };
}

export async function suggestMealsForRemainingMacros(
  input: SuggestMealsInput
): Promise<MealSuggestionsResponse> {
  const remaining = computeRemainingMacros(input.profile, input.consumedToday);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      ...buildDeterministicMeals(input, remaining),
      fallback_reason: "CUSTOM_GEMINI_API_KEY / GEMINI_API_KEY not configured",
    };
  }

  const foodMap = new Map(input.foods.map((f) => [f.id, f]));
  const catalogContext = input.foods
    .slice(0, 40)
    .map(
      (f) =>
        `ID ${f.id}: ${f.name} (${f.calories_per_100g} kcal, P:${f.protein_per_100g}g, C:${f.carbs_per_100g}g, G:${f.fats_per_100g}g por 100g)`
    )
    .join("\n");

  const prompt = [
    "Eres el Copiloto Nutricional Clínico de Kawsay. Responde estrictamente en español.",
    `Perfil del usuario: objetivo=${input.profile?.goal ?? "maintenance"}, peso=${input.profile?.weight ?? 70}kg, actividad=${input.profile?.activity_level ?? "moderate"}.`,
    input.latestResult
      ? `ISAK más reciente: grasa=${input.latestResult.body_fat_percentage ?? "N/D"}%, masa magra=${input.latestResult.lean_mass ?? "N/D"}kg, somatotipo=${input.latestResult.somatotype ?? "N/D"}.`
      : "Sin evaluación ISAK previa.",
    `Macros consumidos hoy: ${Math.round(input.consumedToday.calories)} kcal, P=${round1(input.consumedToday.protein)}g, C=${round1(input.consumedToday.carbs)}g, G=${round1(input.consumedToday.fats)}g.`,
    `Brecha restante hoy: ${remaining.calories} kcal, Proteína=${remaining.protein}g, Carbohidratos=${remaining.carbs}g, Grasas=${remaining.fats}g.`,
    input.preferredMealType ? `Priorizar sugerencias para el bloque: ${input.preferredMealType}.` : "",
    input.preferenceNote ? `Nota del usuario: ${input.preferenceNote}` : "",
    "Usa EXCLUSIVAMENTE food_id existentes de este catálogo para armar entre 3 y 4 comidas realistas con porciones en gramos:",
    catalogContext,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const rawText = await generateJsonWithFallback(ai, prompt, {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        suggestions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              meal_type: { type: Type.STRING },
              rationale: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    food_id: { type: Type.INTEGER },
                    grams: { type: Type.NUMBER },
                  },
                  required: ["food_id", "grams"],
                },
              },
            },
            required: ["title", "meal_type", "rationale", "items"],
          },
        },
      },
      required: ["summary", "suggestions"],
    });

    const parsed = JSON.parse(rawText) as {
      summary?: string;
      suggestions?: Array<{
        title?: string;
        meal_type?: string;
        rationale?: string;
        items?: Array<{ food_id?: number; grams?: number }>;
      }>;
    };

    const validatedSuggestions: SuggestedMealPlan[] = [];
    for (const rawSug of parsed.suggestions ?? []) {
      const items: SuggestedMealItem[] = [];
      for (const rawItem of rawSug.items ?? []) {
        const food = foodMap.get(Number(rawItem.food_id));
        if (!food) continue;
        if (items.some((existing) => existing.food_id === food.id)) continue;
        const grams = Number(rawItem.grams);
        if (!Number.isFinite(grams) || grams <= 0) continue;
        items.push(hydrateFoodItem(food, grams));
      }
      if (items.length === 0) continue;

      validatedSuggestions.push({
        title: String(rawSug.title || "Sugerencia Nutricional").trim(),
        meal_type: normalizeMealSlot(rawSug.meal_type),
        rationale: String(rawSug.rationale || "Combinación ajustada a tus macros restantes.").trim(),
        items,
        totals: sumSuggestionTotals(items),
      });
    }

    if (validatedSuggestions.length === 0) {
      throw new AiCopilotUpstreamError(
        "No se pudieron validar alimentos del catálogo en la respuesta de IA."
      );
    }

    return {
      summary: String(parsed.summary || "Sugerencias nutricionales personalizadas para hoy.").trim(),
      source: "gemini",
      remaining_macros: remaining,
      suggestions: validatedSuggestions.slice(0, 4),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido al consultar Gemini.";
    console.warn(`[Kawsay AI] Gemini no disponible para suggest-meals, usando motor determinístico: ${message}`);
    return {
      ...buildDeterministicMeals(input, remaining),
      fallback_reason: message,
    };
  }
}

function buildDeterministicDailyPlan(
  input: PlanDayInput,
  remaining: MacroTotals
): DailyPlanResponse {
  const priorityScore: Record<string, number> = { alta: 3, media: 2, baja: 1 };
  const sorted = [...input.pendingTasks].sort((a, b) => {
    const pDiff = (priorityScore[b.priority] ?? 2) - (priorityScore[a.priority] ?? 2);
    if (pDiff !== 0) return pDiff;
    const da = a.due_date || "9999-12-31";
    const db = b.due_date || "9999-12-31";
    return da.localeCompare(db);
  });

  const blocks: DailyFocusBlock[] = [];
  const topTask = sorted[0] ?? null;
  const secondTask = sorted[1] ?? null;
  const thirdTask = sorted[2] ?? null;

  blocks.push({
    period: "Mañana",
    time_window: "08:30 - 09:20",
    focus_minutes: topTask?.priority === "alta" ? 50 : 25,
    task_id: topTask?.id ?? null,
    title: topTask ? topTask.title : "Bloque de enfoque profundo prioritario",
    rationale: topTask
      ? `Prioridad ${topTask.priority.toUpperCase()} (${topTask.category})${topTask.due_date ? ` · fecha objetivo ${topTask.due_date}` : ""}. Aprovecha el pico de cortisol y claridad mental matutina.`
      : "No tienes tareas pendientes urgentes; utiliza este bloque para definir metas semanales.",
    energy_tip:
      remaining.protein > 60
        ? "Acompaña con un desayuno de proteína + carbohidrato lento (avena + huevo) para sostener atención 3 horas."
        : "Hidratación de 500 ml de agua antes de iniciar tu primer Pomodoro.",
  });

  blocks.push({
    period: "Tarde",
    time_window: "14:30 - 15:15",
    focus_minutes: secondTask?.category === "salud" ? 45 : 25,
    task_id: secondTask?.id ?? null,
    title: secondTask ? secondTask.title : "Ejecución de salud / seguimiento operativo",
    rationale: secondTask
      ? `Bloque intermedio ideal para avanzar en categoría ${secondTask.category} sin fatiga cognitiva excesiva.`
      : "Reserva 25 minutos para movilidad activa o revisión de registro nutricional.",
    energy_tip:
      remaining.calories > 500
        ? `Te restan ${remaining.calories} kcal hoy: asegura al menos ${Math.min(45, Math.round(remaining.protein / 2))}g de proteína en el almuerzo previo.`
        : "Evita cargas altas de azúcar simple en la tarde para prevenir somnolencia postprandial.",
  });

  blocks.push({
    period: "Cierre",
    time_window: "18:30 - 19:00",
    focus_minutes: 25,
    task_id: thirdTask?.id ?? null,
    title: thirdTask ? thirdTask.title : "Cierre del día, finanzas y macros",
    rationale: thirdTask
      ? `Cierra el ciclo operativo completando esta tarea (${thirdTask.category}) y actualizando tu balance diario.`
      : "Revisa tus gastos del día y verifica el cumplimiento calórico antes de descansar.",
    energy_tip:
      input.latestResult?.somatotype
        ? `Para tu perfil corporal (${input.latestResult.somatotype}), una cena ligera con proteína de absorción lenta favorece recuperación nocturna.`
        : "Completa tus últimos gramos de proteína en la cena y desconecta pantallas 45 min antes de dormir.",
  });

  const overview =
    input.pendingTasks.length > 0
      ? `Plan diario estructurado sobre ${input.pendingTasks.length} tarea(s) pendiente(s) y ${input.todayFocusMinutes} min de enfoque ya acumulados hoy.`
      : "Agenda despejada: plan preventivo de mantenimiento físico, enfoque estratégico y control financiero.";

  const energyStrategy =
    `Brecha nutricional actual: ${remaining.calories} kcal (${remaining.protein}g proteína, ${remaining.carbs}g carbohidratos, ${remaining.fats}g grasas). ` +
    `Alinea tus comidas principales antes de los bloques de mayor exigencia cognitiva o física.`;

  return {
    overview,
    energy_strategy: energyStrategy,
    source: "deterministic",
    blocks,
  };
}

export async function generateDailyFocusPlan(input: PlanDayInput): Promise<DailyPlanResponse> {
  const remaining = computeRemainingMacros(input.profile, input.consumedToday);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      ...buildDeterministicDailyPlan(input, remaining),
      fallback_reason: "CUSTOM_GEMINI_API_KEY / GEMINI_API_KEY not configured",
    };
  }

  const validTaskIds = new Set(input.pendingTasks.map((t) => t.id));
  const tasksSummary =
    input.pendingTasks.length > 0
      ? input.pendingTasks
          .slice(0, 15)
          .map(
            (t) =>
              `ID ${t.id} | titulo="${t.title}" | prioridad=${t.priority} | categoria=${t.category} | fecha_limite=${t.due_date ?? "sin fecha"} | enfoque_previo=${t.focus_minutes}m`
          )
          .join("\n")
      : "Sin tareas pendientes actualmente.";

  const prompt = [
    "Eres el Copiloto de Productividad y Energía Clínica de Kawsay. Responde estrictamente en español.",
    `Objetivo del usuario: ${input.profile?.goal ?? "maintenance"}, actividad=${input.profile?.activity_level ?? "moderate"}.`,
    `Minutos Pomodoro completados hoy: ${input.todayFocusMinutes}.`,
    `Macros restantes hoy: ${remaining.calories} kcal (P:${remaining.protein}g, C:${remaining.carbs}g, G:${remaining.fats}g).`,
    input.latestResult
      ? `Último ISAK: grasa=${input.latestResult.body_fat_percentage ?? "N/D"}%, masa magra=${input.latestResult.lean_mass ?? "N/D"}kg, somatotipo=${input.latestResult.somatotype ?? "N/D"}.`
      : "Sin evaluación ISAK registrada.",
    "Tareas pendientes reales del usuario (usa sus IDs reales en task_id cuando corresponda, o null si es recomendación general):",
    tasksSummary,
    "Organiza 3 bloques (period debe ser exactamente 'Mañana', 'Tarde' o 'Cierre') conectando tareas de alta prioridad con recomendaciones nutricionales prácticas.",
  ].join("\n");

  try {
    const rawText = await generateJsonWithFallback(ai, prompt, {
      type: Type.OBJECT,
      properties: {
        overview: { type: Type.STRING },
        energy_strategy: { type: Type.STRING },
        blocks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              period: { type: Type.STRING },
              time_window: { type: Type.STRING },
              focus_minutes: { type: Type.INTEGER },
              task_id: { type: Type.INTEGER, nullable: true },
              title: { type: Type.STRING },
              rationale: { type: Type.STRING },
              energy_tip: { type: Type.STRING },
            },
            required: [
              "period",
              "time_window",
              "focus_minutes",
              "title",
              "rationale",
              "energy_tip",
            ],
          },
        },
      },
      required: ["overview", "energy_strategy", "blocks"],
    });

    const parsed = JSON.parse(rawText) as {
      overview?: string;
      energy_strategy?: string;
      blocks?: Array<{
        period?: string;
        time_window?: string;
        focus_minutes?: number;
        task_id?: number | null;
        title?: string;
        rationale?: string;
        energy_tip?: string;
      }>;
    };

    const allowedPeriods = new Set(["Mañana", "Tarde", "Cierre"]);
    const blocks: DailyFocusBlock[] = (parsed.blocks ?? []).slice(0, 4).map((b, idx) => {
      const fallbackPeriod = idx === 0 ? "Mañana" : idx === 1 ? "Tarde" : "Cierre";
      const period = (
        allowedPeriods.has(String(b.period)) ? String(b.period) : fallbackPeriod
      ) as DailyFocusBlock["period"];
      const candidateTaskId =
        b.task_id !== undefined && b.task_id !== null && validTaskIds.has(Number(b.task_id))
          ? Number(b.task_id)
          : null;
      const focusMins = Math.min(90, Math.max(15, Math.round(Number(b.focus_minutes) || 25)));
      return {
        period,
        time_window: String(b.time_window || "09:00 - 09:45").trim(),
        focus_minutes: focusMins,
        task_id: candidateTaskId,
        title: String(b.title || "Bloque de enfoque").trim(),
        rationale: String(b.rationale || "").trim(),
        energy_tip: String(b.energy_tip || "").trim(),
      };
    });

    if (blocks.length === 0) {
      throw new AiCopilotUpstreamError("La respuesta de IA no incluyó bloques de enfoque válidos.");
    }

    return {
      overview: String(parsed.overview || "Plan de enfoque diario generado con IA.").trim(),
      energy_strategy: String(
        parsed.energy_strategy || "Alinea tus macronutrientes con tus bloques de trabajo."
      ).trim(),
      source: "gemini",
      blocks,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido al consultar Gemini.";
    console.warn(`[Kawsay AI] Gemini no disponible para plan-day, usando motor determinístico: ${message}`);
    return {
      ...buildDeterministicDailyPlan(input, remaining),
      fallback_reason: message,
    };
  }
}
