import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Plus,
  Activity,
  Scale,
  Calendar,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  FileText,
  Heart,
  AlertCircle,
} from "lucide-react";

import { parsePlanUpgradeError } from "../../../api/client";
import { useUpgradeModal } from "../../billing/UpgradeModalContext";
import type { PatientDetailViewProps } from "../types/nutritional";
import type { Assessment } from "../../assessment/types/assessment";
import type { AssessmentResultData } from "../../assessment/components/ResultsSummary";
import { assessmentService, type DynamicReportResponse } from "../../assessment/services/assessments";
import { DynamicIsakReportCard } from "../../assessment/components/DynamicIsakReportCard";
import { Somatochart } from "../../assessment/components/Somatochart";
import { BodyCompositionTrendChart } from "../../assessment/components/BodyCompositionTrendChart";

export const PatientDetailView: React.FC<PatientDetailViewProps> = ({
  patientId,
  patientName,
  onBack,
  onNewAssessment,
}) => {
  const { openUpgradeModal } = useUpgradeModal();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [results, setResults] = useState<Array<AssessmentResultData & { assessment_id: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [activeReport, setActiveReport] = useState<DynamicReportResponse | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const [list, resList] = await Promise.all([
          assessmentService.getPatientAssessments(patientId),
          assessmentService.getPatientResults(patientId),
        ]);
        if (!active) return;
        setAssessments(list);
        setResults(resList);
        if (list.length > 0) {
          setExpandedId(list[0].id);
        }
        setError(null);
      } catch {
        if (active) setError("No se pudo obtener el historial clínico del paciente.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchHistory();
    return () => {
      active = false;
    };
  }, [patientId]);

  useEffect(() => {
    let active = true;
    if (!expandedId) {
      return;
    }

    const fetchDynamic = async () => {
      try {
        setLoadingReport(true);
        const report = await assessmentService.getFullReport(patientId, expandedId);
        if (active) setActiveReport(report);
      } catch {
        if (active) setActiveReport(null);
      } finally {
        if (active) setLoadingReport(false);
      }
    };

    void fetchDynamic();
    return () => {
      active = false;
    };
  }, [patientId, expandedId]);

  const toggleExpand = (id: number) => {
    setExpandedId((prev) => {
      const next = prev === id ? null : id;
      if (next === null || next !== prev) {
        setActiveReport(null);
      }
      return next;
    });
  };

  const handleDownloadPdf = async (assessmentId: number) => {
    try {
      setDownloadingPdf(true);
      await assessmentService.downloadPdfReport(patientId, patientName, assessmentId);
      toast.success("Reporte ISAK descargado.");
    } catch (err) {
      const upgradeErr = parsePlanUpgradeError(err);
      if (upgradeErr) {
        openUpgradeModal({
          requiredPlan: upgradeErr.requiredPlan,
          feature: upgradeErr.feature || "clinical_pdf_export",
          reason: upgradeErr.detail,
        });
        return;
      }
      toast.error("No se pudo generar el PDF de la evaluación.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const latestAssessment = assessments[0];

  const resultMap = useMemo(() => {
    const map = new Map<number, AssessmentResultData>();
    results.forEach((r) => map.set(r.assessment_id, r));
    return map;
  }, [results]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 hover:text-slate-900 flex items-center justify-center border border-slate-200 cursor-pointer"
            title="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-lg flex items-center justify-center border border-emerald-200">
              {patientName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{patientName}</h1>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Paciente Activo · ID #{patientId}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNewAssessment(patientId, patientName)}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Evaluación</span>
        </button>
      </div>

      {!loading && assessments.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Consultas</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">{assessments.length}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Último Peso</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">
                {latestAssessment?.measurements?.weight
                  ? `${latestAssessment.measurements.weight} kg`
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Última Evaluación</p>
              <p className="text-sm font-bold text-slate-900">
                {latestAssessment?.measured_at
                  ? new Date(latestAssessment.measured_at).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "Reciente"}
              </p>
            </div>
          </div>
        </div>
      )}

      {!loading && assessments.length > 0 && (
        <div className="space-y-6">
          <Somatochart
            assessments={assessments}
            resultsByAssessmentId={resultMap}
            activeAssessmentId={expandedId}
            onSelectAssessment={(id) => {
              setExpandedId(id);
              setActiveReport(null);
            }}
          />

          <BodyCompositionTrendChart
            assessments={assessments}
            resultsByAssessmentId={resultMap}
          />
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-white rounded-2xl border border-slate-200/80 animate-pulse" />
            ))}
          </div>
          <div className="h-72 bg-white rounded-2xl border border-slate-200/80 animate-pulse" />
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 text-rose-700 rounded-2xl text-sm border border-rose-200 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && assessments.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mx-auto mb-3 text-emerald-600">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">Sin historial disponible</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">
            Este paciente aún no registra evaluaciones antropométricas en la plataforma.
          </p>
          <button
            type="button"
            onClick={() => onNewAssessment(patientId, patientName)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
          >
            Realizar Primera Evaluación
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Historial Cronológico e Informe Dinámico
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {assessments.length} registro(s)
            </span>
          </div>

          {assessments.map((item, index) => {
            const isExpanded = expandedId === item.id;
            const dateFormatted = item.measured_at
              ? new Date(item.measured_at).toLocaleDateString("es-ES", {
                  weekday: "short",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "Fecha no registrada";

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border transition-colors overflow-hidden ${
                  isExpanded ? "border-emerald-500" : "border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <div
                  onClick={() => toggleExpand(item.id)}
                  className="p-4 cursor-pointer flex items-center justify-between gap-4 select-none hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg tabular-nums">
                      #{assessments.length - index}
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm capitalize">{dateFormatted}</h4>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {item.measured_at
                          ? new Date(item.measured_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {item.measurements && (
                      <div className="hidden md:flex items-center gap-4 text-xs text-slate-600 tabular-nums">
                        <span>
                          <strong>Peso:</strong> {item.measurements.weight} kg
                        </span>
                        <span>
                          <strong>Talla:</strong> {item.measurements.height} cm
                        </span>
                      </div>
                    )}
                    <span className="text-slate-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-slate-100 bg-slate-50/40 space-y-5">
                    {item.measurements && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                          <span className="text-xs text-slate-500 block">Peso</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {item.measurements.weight} kg
                          </span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                          <span className="text-xs text-slate-500 block">Estatura</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {item.measurements.height} cm
                          </span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                          <span className="text-xs text-slate-500 block">Frec. Cardíaca</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {item.measurements.heart_rate ?? "—"} ppm
                          </span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                          <span className="text-xs text-slate-500 block">Presión</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {item.measurements.systolic_pressure && item.measurements.diastolic_pressure
                              ? `${item.measurements.systolic_pressure}/${item.measurements.diastolic_pressure}`
                              : "—"}
                          </span>
                        </div>
                      </div>
                    )}

                    {(item.notes || item.recommendations) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {item.notes && (
                          <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-xl text-xs text-amber-900">
                            <strong className="font-bold mb-1 text-amber-800 flex items-center gap-1.5">
                              <FileText className="w-4 h-4" /> Notas Clínicas
                            </strong>
                            <p className="leading-relaxed">{item.notes}</p>
                          </div>
                        )}
                        {item.recommendations && (
                          <div className="bg-emerald-50/60 border border-emerald-200 p-3.5 rounded-xl text-xs text-emerald-900">
                            <strong className="font-bold mb-1 text-emerald-800 flex items-center gap-1.5">
                              <Heart className="w-4 h-4" /> Recomendaciones
                            </strong>
                            <p className="leading-relaxed">{item.recommendations}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {loadingReport ? (
                      <div className="bg-white border border-slate-200/80 rounded-xl p-6 text-center text-xs text-slate-500">
                        Calculando informe ISAK dinámico...
                      </div>
                    ) : (
                      activeReport &&
                      activeReport.assessment_id === item.id && (
                        <DynamicIsakReportCard
                          report={activeReport}
                          onDownloadPdf={() => handleDownloadPdf(item.id)}
                          downloadingPdf={downloadingPdf}
                        />
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};