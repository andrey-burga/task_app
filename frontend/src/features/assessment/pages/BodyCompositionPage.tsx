import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Calendar, ClipboardList, Scale, TrendingDown, Activity, Download, Lock, Sparkles } from "lucide-react";
import { getEffectiveUserPlan, useAuth } from "../../../context/AuthContext";
import { parsePlanUpgradeError } from "../../../api/client";
import { useUpgradeModal } from "../../billing/UpgradeModalContext";
import { assessmentService, type DynamicReportResponse } from "../services/assessments";
import type { Assessment } from "../types/assessment";
import type { AssessmentResultData } from "../components/ResultsSummary";
import { DynamicIsakReportCard } from "../components/DynamicIsakReportCard";
import { Somatochart } from "../components/Somatochart";
import { BodyCompositionTrendChart } from "../components/BodyCompositionTrendChart";

export default function BodyCompositionPage() {
  const { user } = useAuth();
  const { openUpgradeModal } = useUpgradeModal();
  const isFreeClient = getEffectiveUserPlan(user) === "free" && user?.role === "client";
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [results, setResults] = useState<Array<AssessmentResultData & { assessment_id: number }>>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [fullReport, setFullReport] = useState<DynamicReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user?.id) return;

    const load = async () => {
      try {
        setLoading(true);
        const [hist, resList] = await Promise.all([
          assessmentService.getPatientAssessments(user.id),
          assessmentService.getPatientResults(user.id),
        ]);
        if (!active) return;
        setAssessments(hist);
        setResults(resList);
        if (hist.length > 0) {
          setSelectedId(hist[0].id);
        }
      } catch {
        if (active) toast.error("No se pudo cargar tu historial antropométrico.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    if (!user?.id || !selectedId) return;

    const loadReport = async () => {
      try {
        setLoadingReport(true);
        const rep = await assessmentService.getFullReport(user.id, selectedId);
        if (active) setFullReport(rep);
      } catch {
        if (active) toast.error("No se pudo cargar el informe dinámico.");
      } finally {
        if (active) setLoadingReport(false);
      }
    };

    void loadReport();
    return () => {
      active = false;
    };
  }, [user?.id, selectedId]);

  const resultMap = useMemo(() => {
    const map = new Map<number, AssessmentResultData>();
    results.forEach((r) => map.set(r.assessment_id, r));
    return map;
  }, [results]);

  const handleDownloadPdf = async () => {
    if (!user?.id || !selectedId) return;
    try {
      setDownloadingPdf(true);
      await assessmentService.downloadPdfReport(
        user.id,
        user.username || "Paciente",
        selectedId
      );
      toast.success("Reporte PDF descargado.");
    } catch (err) {
      const upgradeErr = parsePlanUpgradeError(err);
      if (upgradeErr) {
        openUpgradeModal({
          requiredPlan: upgradeErr.requiredPlan,
          feature: upgradeErr.feature || "client_pdf_export",
          reason: upgradeErr.detail,
        });
        return;
      }
      toast.error("No se pudo descargar el reporte PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const latestResult = assessments[0] ? resultMap.get(assessments[0].id) : null;

  return (
    <div className="space-y-6">
      {/* Header Control Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Composición Corporal ISAK
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Evolución de peso, porcentaje de grasa, masa magra y Somatocarta Heath-Carter.
          </p>
        </div>

        {assessments.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-xl px-3.5 py-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <select
                value={selectedId ?? ""}
                onChange={(e) => {
                  const nextId = Number(e.target.value);
                  if (isFreeClient && assessments[0] && nextId !== assessments[0].id) {
                    openUpgradeModal({
                      requiredPlan: "pro",
                      feature: "somatochart_history",
                      reason:
                        "El historial completo de evaluaciones ISAK y trayectoria en Somatocarta está disponible en Kawsay Pro.",
                    });
                    return;
                  }
                  setSelectedId(nextId);
                }}
                aria-label="Seleccionar evaluación ISAK"
                className="text-xs font-semibold text-slate-700 bg-transparent outline-none cursor-pointer"
              >
                {assessments.map((a, idx) => (
                  <option key={a.id} value={a.id}>
                    {idx === 0 ? "Más reciente · " : `Sesión #${assessments.length - idx} ${isFreeClient ? "(Pro) " : ""}· `}
                    {a.measured_at
                      ? new Date(a.measured_at).toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "Sin fecha"}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf || !selectedId}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isFreeClient ? <Lock className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{downloadingPdf ? "Generando PDF..." : "Descargar PDF"}</span>
            </button>
          </div>
        )}
      </div>

      {assessments.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-16 px-6 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Aún no tienes evaluaciones antropométricas
          </h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Cuando tu nutricionista registre tu evaluación ISAK, aquí verás tu somatotipo,
            porcentaje de grasa corporal, masa muscular y reportes descargables en PDF.
          </p>
        </div>
      ) : (
        <>
          {/* ZONE 1: TOP KPI SUMMARY STRIP */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span>Peso Actual</span>
                <Scale className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
                {assessments[0]?.measurements?.weight ?? "--"} kg
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {assessments.length} evaluación(es) registradas
              </p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span>Grasa Corporal</span>
                <TrendingDown className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {latestResult?.body_fat_percentage !== null &&
                latestResult?.body_fat_percentage !== undefined
                  ? `${latestResult.body_fat_percentage}%`
                  : "N/D"}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Masa magra: {latestResult?.lean_mass ?? "N/D"} kg
              </p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span>Somatotipo</span>
                <Activity className="w-4 h-4 text-teal-600" />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-slate-900">
                {latestResult?.somatotype || "Pendiente"}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                TDEE estimado: {latestResult?.tdee ? `${Math.round(latestResult.tdee)} kcal` : "N/D"}
              </p>
            </div>
          </section>

          {/* ZONE 2: PRIMARY INTERACTIVE WORKSPACE (Somatochart + Recomposition Trend) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-6">
              <Somatochart
                assessments={isFreeClient ? assessments.slice(0, 1) : assessments}
                resultsByAssessmentId={resultMap}
                activeAssessmentId={selectedId}
                onSelectAssessment={(id) => setSelectedId(id)}
              />
            </div>

            <div className="xl:col-span-6">
              {isFreeClient && assessments.length > 1 ? (
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Evolución Histórica ISAK
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Comparativa de peso, masa magra, masa grasa y trayectoria en Somatocarta ({assessments.length} sesiones)
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-lg shrink-0">
                      <Lock className="w-3 h-3" />
                      <span>Pro</span>
                    </span>
                  </div>

                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-8 text-center space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-emerald-700 flex items-center justify-center mx-auto">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-900">
                        Historial completo de recomposición bloqueado
                      </p>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        En el plan Esencial puedes consultar tu evaluación más reciente. Activa Kawsay Pro para visualizar tu trayectoria completa entre consultas y exportar reportes PDF.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openUpgradeModal({
                          requiredPlan: "pro",
                          feature: "somatochart_history",
                          reason:
                            "Visualiza la trayectoria completa de tu Somatocarta, curvas de recomposición y reportes PDF con Kawsay Pro.",
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Desbloquear con Kawsay Pro</span>
                    </button>
                  </div>
                </div>
              ) : (
                <BodyCompositionTrendChart
                  assessments={assessments}
                  resultsByAssessmentId={resultMap}
                />
              )}
            </div>
          </div>

          {/* ZONE 3: HISTORICAL / DETAILED CLINICAL REPORT */}
          {loadingReport ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
              <div className="h-6 w-56 bg-slate-200 rounded-xl animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-28 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            fullReport && (
              <DynamicIsakReportCard
                report={fullReport}
                onDownloadPdf={handleDownloadPdf}
                downloadingPdf={downloadingPdf}
              />
            )
          )}
        </>
      )}
    </div>
  );
}
