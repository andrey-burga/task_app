import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck2, Clock, RefreshCw, Sparkles, ArrowUpRight, Utensils } from "lucide-react";
import toast from "react-hot-toast";
import { parsePlanUpgradeError } from "../../../api/client";
import { useUpgradeModal } from "../../billing/UpgradeModalContext";
import { aiCopilotService, type DailyPlanResponse } from "../../ai/services/aiCopilotService";

interface DailyFocusPlanCardProps {
  selectedDate: string;
  pendingCount: number;
}

export const DailyFocusPlanCard: React.FC<DailyFocusPlanCardProps> = ({
  selectedDate,
  pendingCount,
}) => {
  const { openUpgradeModal } = useUpgradeModal();
  const [plan, setPlan] = useState<DailyPlanResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGeneratePlan = async () => {
    try {
      setLoading(true);
      const data = await aiCopilotService.planDay(selectedDate);
      setPlan(data);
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
        errorObj.response?.data?.detail || "No se pudo generar el plan diario con el Copiloto."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Copiloto Diario de Enfoque y Energía
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Organiza tus {pendingCount} tarea(s) pendiente(s) en bloques de concentración alineados con tus macros e ISAK.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGeneratePlan}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer self-start sm:self-center shrink-0"
        >
          {loading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Generando plan...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{plan ? "Regenerar plan del día" : "Planificar mi día"}</span>
            </>
          )}
        </button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-xl bg-slate-50 border border-slate-200/80 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && plan && (
        <div className="space-y-4 pt-1">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-slate-700">
            <div className="space-y-1">
              <p className="font-semibold text-slate-900">{plan.overview}</p>
              <p className="text-slate-600">{plan.energy_strategy}</p>
            </div>
            <span className="text-[11px] font-medium text-slate-500 shrink-0">
              Motor: {plan.source === "gemini" ? "Gemini IA" : "Planificador Clínico"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plan.blocks.map((block, idx) => (
              <div
                key={`${block.period}-${idx}`}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-700 uppercase tracking-wider">
                      {block.period}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 font-medium tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {block.time_window} · {block.focus_minutes}m
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {block.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{block.rationale}</p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-200/70">
                  <div className="flex items-start gap-2 text-[11px] text-slate-600">
                    <Utensils className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{block.energy_tip}</span>
                  </div>

                  <Link
                    to={block.task_id ? `/tasks?focus=${block.task_id}` : "/tasks"}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    <span>
                      {block.task_id ? "Iniciar Pomodoro en esta tarea" : "Abrir agenda Pomodoro"}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
