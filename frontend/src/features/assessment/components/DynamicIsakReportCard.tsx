import React from "react";
import { FileDown, Activity, ShieldCheck, Ruler, Flame } from "lucide-react";
import ResultsSummary, { type AssessmentResultData } from "./ResultsSummary";
import type { DynamicReportResponse } from "../services/assessments";

interface DynamicIsakReportCardProps {
  report: DynamicReportResponse;
  onDownloadPdf?: () => void;
  downloadingPdf?: boolean;
}

const fmt = (val: number | null | undefined, unit = "", digits = 2): string => {
  if (val === null || val === undefined || !Number.isFinite(val)) return "N/D";
  const formatted = Number.isInteger(val) ? String(val) : val.toFixed(digits);
  return unit ? `${formatted} ${unit}` : formatted;
};

export const DynamicIsakReportCard: React.FC<DynamicIsakReportCardProps> = ({
  report,
  onDownloadPdf,
  downloadingPdf = false,
}) => {
  const resultsPayload: AssessmentResultData = {
    bmi: report.anthropometry_summary.bmi,
    body_density: report.body_composition.density,
    body_fat_percentage: report.body_composition.body_fat_percentage,
    fat_mass: report.body_composition.fat_mass_kg,
    lean_mass: report.body_composition.lean_mass_kg,
    skeletal_muscle_mass: report.body_composition.skeletal_muscle_mass_kg,
    bone_mass: report.body_composition.bone_mass_kg,
    residual_mass: report.body_composition.residual_mass_kg,
    skin_mass: report.body_composition.skin_mass_kg,
    ffmi: report.body_composition.ffmi,
    fmi: report.body_composition.fmi,
    bmr: report.energy_expenditure.bmr_kcal,
    tdee: report.energy_expenditure.tdee_kcal,
    somatotype:
      report.somatotype.classification === "Indeterminado"
        ? null
        : report.somatotype.classification,
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
            Informe Antropométrico ISAK #{report.assessment_id}
          </p>
          <h3 className="text-lg font-bold text-slate-900 mt-0.5">
            {report.patient.username} ·{" "}
            <span className="font-medium text-slate-500">
              {new Date(report.measured_at).toLocaleDateString("es-ES", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            IMC: {report.anthropometry_summary.bmi} ({report.anthropometry_summary.bmi_classification})
            {report.anthropometry_summary.sum_6_skinfolds_mm !== null &&
              ` · Suma 6 pliegues: ${report.anthropometry_summary.sum_6_skinfolds_mm} mm`}
          </p>
        </div>

        {onDownloadPdf && (
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <FileDown className="w-4 h-4" />
            <span>{downloadingPdf ? "Generando PDF..." : "Descargar Informe PDF"}</span>
          </button>
        )}
      </div>

      {/* Somatotype + Health Ratios + Corrected Perimeters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Somatotipo Heath-Carter */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Somatotipo Heath-Carter</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xl font-bold text-slate-900">{report.somatotype.classification}</p>
            {report.somatotype.classification !== "Indeterminado" && (
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                ({report.somatotype.somatochart_x}, {report.somatotype.somatochart_y})
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="bg-slate-50 rounded-lg p-2">
              <span className="block text-[11px] text-slate-500">Endo</span>
              <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                {report.somatotype.endomorphy}
              </span>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <span className="block text-[11px] text-slate-500">Meso</span>
              <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                {report.somatotype.mesomorphy}
              </span>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <span className="block text-[11px] text-slate-500">Ecto</span>
              <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                {report.somatotype.ectomorphy}
              </span>
            </div>
          </div>
        </div>

        {/* Perímetros Corregidos */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Perímetros Corregidos</span>
            <Ruler className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Brazo corregido</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {fmt(report.muscularity_corrected_perimeters.arm_corrected_cm, "cm")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Muslo corregido</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {fmt(report.muscularity_corrected_perimeters.thigh_corrected_cm, "cm")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pantorrilla corregida</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {fmt(report.muscularity_corrected_perimeters.calf_corrected_cm, "cm")}
              </span>
            </div>
          </div>
        </div>

        {/* Índices de Salud & Energía */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Índices de Riesgo</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Cintura / Cadera</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {fmt(report.health_ratios.waist_hip_ratio)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cintura / Talla</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {fmt(report.health_ratios.waist_height_ratio)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Riesgo cardiometabólico</span>
              <span
                className={`font-bold ${
                  report.health_ratios.risk_level === "Bajo"
                    ? "text-emerald-600"
                    : report.health_ratios.risk_level === "Elevado"
                    ? "text-rose-600"
                    : "text-slate-500"
                }`}
              >
                {report.health_ratios.risk_level}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reutilización del resumen ISAK completo */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <ResultsSummary results={resultsPayload} />
      </div>

      {/* Energía y Recomendaciones */}
      {(report.notes || report.recommendations || report.energy_expenditure.target_calories) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>Observaciones Clínicas</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {report.notes || "Sin notas clínicas registradas en esta sesión."}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
              Recomendaciones del Especialista
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {report.recommendations || "Mantener el plan nutricional asignado y controles periódicos."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
