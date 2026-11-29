import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import {
  Stethoscope,
  Users,
  Calendar,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ArrowLeft,
  Menu,
  X,
  Search,
  UserPlus,
  Activity,
  Scale,
  ClipboardList,
  FileDown,
  FileText,
  Compass,
  Link as LinkIcon,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Heart,
  Lock,
  Sparkles,
} from "lucide-react";
import { getEffectiveUserPlan, useAuth } from "../../../context/AuthContext";
import { api, parsePlanUpgradeError } from "../../../api/client";
import { useUpgradeModal } from "../../billing/UpgradeModalContext";
import { PLAN_LABELS } from "../../billing/plansData";
import Logo from "../../../assets/Logo1.png";
import { AssessmentForm } from "../../assessment/components/AssessmentForm";
import { Somatochart } from "../../assessment/components/Somatochart";
import { BodyCompositionTrendChart } from "../../assessment/components/BodyCompositionTrendChart";
import { DynamicIsakReportCard } from "../../assessment/components/DynamicIsakReportCard";
import { ScheduleView } from "./ScheduleView";
import {
  assessmentService,
  type DynamicReportResponse,
} from "../../assessment/services/assessments";
import type { Assessment } from "../../assessment/types/assessment";
import type { AssessmentResultData } from "../../assessment/components/ResultsSummary";

type WorkspaceMode = "studio" | "schedule";
type StudioTab = "summary" | "new_assessment" | "history";

interface PatientItem {
  id: number;
  username: string;
  email: string;
  avatar_url?: string;
  first_name?: string;
  last_name?: string;
}

interface ApiErrorResponse {
  detail?: string;
}

export const NutritionistDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { openUpgradeModal } = useUpgradeModal();
  const effectivePlan = getEffectiveUserPlan(user);
  const planLabel = PLAN_LABELS[effectivePlan];
  const isClinicalUnlocked = user?.role === "admin" || effectivePlan === "clinical";

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("studio");
  const [studioTab, setStudioTab] = useState<StudioTab>("summary");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Roster state
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [patientsError, setPatientsError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);

  // Selected patient clinical data
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [results, setResults] = useState<Array<AssessmentResultData & { assessment_id: number }>>([]);
  const [loadingClinical, setLoadingClinical] = useState(false);
  const [activeAssessmentId, setActiveAssessmentId] = useState<number | null>(null);
  const [activeReport, setActiveReport] = useState<DynamicReportResponse | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Register / Assign Patient Modal state
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [modalMode, setModalMode] = useState<"assign" | "register">("assign");
  const [assignEmail, setAssignEmail] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [submittingModal, setSubmittingModal] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const nutritionistName = user?.username || "Especialista Clínico";
  const nutritionistId = user?.id || 1;
  const initials = nutritionistName.slice(0, 2).toUpperCase();

  const formattedToday = useMemo(() => {
    const formatted = new Intl.DateTimeFormat("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "short",
    }).format(new Date());
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }, []);

  const fetchPatients = useCallback(async () => {
    try {
      setLoadingPatients(true);
      const response = await api.get("/assessments/nutritionist/my-patients");
      const raw = response.data;
      const list: PatientItem[] = Array.isArray(raw)
        ? raw
        : raw?.patients || raw?.data || [];
      setPatients(list);
      setPatientsError(null);
      setSelectedPatientId((prev) => {
        if (prev && list.some((p) => p.id === prev)) return prev;
        return list.length > 0 ? list[0].id : null;
      });
    } catch {
      setPatientsError("No se pudo cargar la lista de pacientes.");
      setPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/assessments/nutritionist/my-patients")
      .then((response) => {
        if (!active) return;
        const raw = response.data;
        const list: PatientItem[] = Array.isArray(raw)
          ? raw
          : raw?.patients || raw?.data || [];
        setPatients(list);
        setPatientsError(null);
        setSelectedPatientId((prev) => {
          if (prev && list.some((p) => p.id === prev)) return prev;
          return list.length > 0 ? list[0].id : null;
        });
      })
      .catch(() => {
        if (!active) return;
        setPatientsError("No se pudo cargar la lista de pacientes.");
        setPatients([]);
      })
      .finally(() => {
        if (active) setLoadingPatients(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const getPatientDisplayName = (p: PatientItem | null): string => {
    if (!p) return "Paciente";
    if (p.first_name) {
      return `${p.first_name}${p.last_name ? ` ${p.last_name}` : ""}`;
    }
    return p.username;
  };

  const fetchPatientClinicalData = useCallback(async (pid: number) => {
    try {
      setLoadingClinical(true);
      const [assessList, resList] = await Promise.all([
        assessmentService.getPatientAssessments(pid),
        assessmentService.getPatientResults(pid),
      ]);
      setAssessments(assessList);
      setResults(resList);
      if (assessList.length > 0) {
        setActiveAssessmentId((prev) =>
          prev && assessList.some((a) => a.id === prev) ? prev : assessList[0].id
        );
      } else {
        setActiveAssessmentId(null);
        setActiveReport(null);
      }
    } catch {
      setAssessments([]);
      setResults([]);
      setActiveAssessmentId(null);
      setActiveReport(null);
    } finally {
      setLoadingClinical(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedPatientId) return;
    let active = true;
    Promise.all([
      assessmentService.getPatientAssessments(selectedPatientId),
      assessmentService.getPatientResults(selectedPatientId),
    ])
      .then(([assessList, resList]) => {
        if (!active) return;
        setAssessments(assessList);
        setResults(resList);
        if (assessList.length > 0) {
          setActiveAssessmentId((prev) =>
            prev && assessList.some((a) => a.id === prev) ? prev : assessList[0].id
          );
        } else {
          setActiveAssessmentId(null);
          setActiveReport(null);
        }
      })
      .catch(() => {
        if (!active) return;
        setAssessments([]);
        setResults([]);
        setActiveAssessmentId(null);
        setActiveReport(null);
      })
      .finally(() => {
        if (active) setLoadingClinical(false);
      });
    return () => {
      active = false;
    };
  }, [selectedPatientId]);

  useEffect(() => {
    if (!selectedPatientId || !activeAssessmentId) return;

    let active = true;
    assessmentService
      .getFullReport(selectedPatientId, activeAssessmentId)
      .then((report) => {
        if (active) setActiveReport(report);
      })
      .catch(() => {
        if (active) setActiveReport(null);
      })
      .finally(() => {
        if (active) setLoadingReport(false);
      });

    return () => {
      active = false;
    };
  }, [selectedPatientId, activeAssessmentId]);

  const resultMap = useMemo(() => {
    const map = new Map<number, AssessmentResultData>();
    results.forEach((r) => map.set(r.assessment_id, r));
    return map;
  }, [results]);

  const filteredPatients = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const fullName = getPatientDisplayName(p).toLowerCase();
      return (
        fullName.includes(q) ||
        p.username?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q)
      );
    });
  }, [patients, searchTerm]);

  const latestAssessment = assessments[0] ?? null;
  const latestResult = latestAssessment ? resultMap.get(latestAssessment.id) ?? null : null;

  const handleDownloadPdf = async (assessmentId: number) => {
    if (!selectedPatient) return;
    try {
      setDownloadingPdf(true);
      await assessmentService.downloadPdfReport(
        selectedPatient.id,
        getPatientDisplayName(selectedPatient),
        assessmentId
      );
      toast.success("Reporte clínico ISAK descargado");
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

  const handleOpenPatientModal = () => {
    if (!isClinicalUnlocked && patients.length >= 2) {
      openUpgradeModal({
        requiredPlan: "clinical",
        feature: "nutritionist_patients_limit",
        reason:
          "Tu plan actual permite gestionar hasta 2 pacientes activos. Activa Kawsay Clínico para ampliar tu cartera de pacientes sin límites.",
      });
      return;
    }
    setModalError(null);
    setModalSuccess(null);
    setShowPatientModal(true);
  };

  const handleSubmitPatientModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingModal(true);
    setModalError(null);
    setModalSuccess(null);

    try {
      let targetEmail = assignEmail.trim();
      if (modalMode === "assign") {
        const res = await api.post("/assessments/assign-patient", { email: targetEmail });
        const assignedName = res.data?.patient?.username || targetEmail;
        setModalSuccess(`Paciente "${assignedName}" asociado correctamente.`);
        setAssignEmail("");
      } else {
        targetEmail = regEmail.trim();
        await api.post("/auth/register", {
          username: regUsername.trim(),
          email: targetEmail,
          password: regPassword,
        });
        await api.post("/assessments/assign-patient", { email: targetEmail });
        setModalSuccess(`Paciente "${regUsername.trim()}" registrado y asociado.`);
        setRegUsername("");
        setRegEmail("");
        setRegPassword("");
      }

      await fetchPatients();
      setTimeout(() => {
        setShowPatientModal(false);
        setModalSuccess(null);
      }, 1100);
    } catch (err: unknown) {
      const upgradeErr = parsePlanUpgradeError(err);
      if (upgradeErr) {
        setShowPatientModal(false);
        openUpgradeModal({
          requiredPlan: upgradeErr.requiredPlan,
          feature: upgradeErr.feature || "nutritionist_patients_limit",
          reason: upgradeErr.detail,
        });
        return;
      }
      const errorObj = err as AxiosError<ApiErrorResponse>;
      setModalError(
        errorObj.response?.data?.detail ||
          (modalMode === "assign"
            ? "No se encontró una cuenta con ese correo o ya está asociada."
            : "Error al registrar. El correo o usuario podrían estar en uso.")
      );
    } finally {
      setSubmittingModal(false);
    }
  };

  const handleAssessmentSaved = async () => {
    toast.success("Evaluación ISAK registrada correctamente");
    if (selectedPatientId) {
      await fetchPatientClinicalData(selectedPatientId);
    }
    setStudioTab("history");
  };

  return (
    <div className="min-h-screen flex bg-slate-50/70 text-slate-900">
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-screen bg-white border-r border-slate-200/80 transition-[width] duration-200 shrink-0 ${
          sidebarCollapsed ? "w-[76px]" : "w-64"
        }`}
      >
        {/* Brand + Collapse */}
        <div className="h-16 px-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
          <div className={`flex items-center gap-2.5 min-w-0 ${sidebarCollapsed ? "mx-auto" : ""}`}>
            <img src={Logo} alt="Kawsay" className="h-7 w-7 object-contain shrink-0" />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="text-base font-bold tracking-tight text-slate-900 block leading-tight truncate">
                  Kawsay
                </span>
                <span className="text-[11px] font-medium text-emerald-700 block truncate">
                  Portal Clínico ISAK
                </span>
              </div>
            )}
          </div>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Contraer menú"
              aria-label="Contraer menú lateral"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Expandir menú"
              aria-label="Expandir menú lateral"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-1">
            {!sidebarCollapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Consulta Clínica
              </p>
            )}
            <button
              type="button"
              onClick={() => setWorkspaceMode("studio")}
              title={sidebarCollapsed ? "Estudio Clínico" : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                sidebarCollapsed ? "justify-center" : ""
              } ${
                workspaceMode === "studio"
                  ? "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent"
              }`}
            >
              <Stethoscope className="w-[18px] h-[18px] shrink-0" />
              {!sidebarCollapsed && <span>Estudio Clínico</span>}
            </button>

            <button
              type="button"
              onClick={() => setWorkspaceMode("schedule")}
              title={sidebarCollapsed ? "Agenda de Citas" : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                sidebarCollapsed ? "justify-center" : ""
              } ${
                workspaceMode === "schedule"
                  ? "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent"
              }`}
            >
              <Calendar className="w-[18px] h-[18px] shrink-0" />
              {!sidebarCollapsed && <span>Agenda de Citas</span>}
            </button>
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-100">
            {!sidebarCollapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Navegación
              </p>
            )}
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              title={sidebarCollapsed ? "Volver a Vista Usuario" : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 transition-colors cursor-pointer whitespace-nowrap ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <ArrowLeft className="w-[18px] h-[18px] shrink-0" />
              {!sidebarCollapsed && <span>Vista Personal</span>}
            </button>
          </div>
        </div>

        {/* Bottom User Profile */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/60 space-y-2">
          {!sidebarCollapsed && (
            <div className="px-2.5 py-2 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
                {planLabel}{user?.plan_status === "trialing" && effectivePlan !== "free" ? " · Prueba" : ""}
              </p>
              {!isClinicalUnlocked ? (
                <button
                  type="button"
                  onClick={() =>
                    openUpgradeModal({
                      requiredPlan: "clinical",
                      feature: "nutritionist_patients_limit",
                      reason: "Activa Kawsay Clínico para gestionar pacientes ilimitados y exportar PDFs.",
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Mejorar</span>
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                  Activo
                </span>
              )}
            </div>
          )}

          <div className={`flex items-center gap-3 p-2 rounded-xl ${sidebarCollapsed ? "justify-center" : ""}`}>
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={nutritionistName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">{nutritionistName}</p>
                <p className="text-xs text-slate-500 truncate">Nutricionista Clínico</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={logout}
            title={sidebarCollapsed ? "Cerrar Sesión" : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap ${
              sidebarCollapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Abrir menú clínico"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
                {workspaceMode === "studio"
                  ? "Estudio Clínico Antropométrico"
                  : "Agenda de Seguimiento"}
              </h1>
              <p className="text-xs text-slate-500 truncate hidden sm:block">
                {formattedToday} ·{" "}
                {selectedPatient && workspaceMode === "studio"
                  ? `Paciente activo: ${getPatientDisplayName(selectedPatient)}`
                  : `${patients.length} paciente(s) bajo seguimiento`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setWorkspaceMode((prev) => (prev === "studio" ? "schedule" : "studio"))
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {workspaceMode === "studio" ? (
                <>
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Ver Agenda</span>
                </>
              ) : (
                <>
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Estudio Clínico</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenPatientModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {!isClinicalUnlocked && patients.length >= 2 ? (
                <Lock className="w-4 h-4" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              <span>Inscribir / Asociar</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <div className="relative z-10 w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col">
              <div className="h-16 px-4 border-b border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img src={Logo} alt="Kawsay" className="h-7 w-7 object-contain" />
                  <span className="text-base font-bold text-slate-900">Portal Clínico</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                  aria-label="Cerrar menú"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 p-4 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceMode("studio");
                    setMobileDrawerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    workspaceMode === "studio"
                      ? "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>Estudio Clínico</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceMode("schedule");
                    setMobileDrawerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    workspaceMode === "schedule"
                      ? "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Agenda de Citas</span>
                </button>

                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/70"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver a Vista Personal</span>
                  </button>
                </div>
              </div>

              <div className="p-4 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Workspace Canvas */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {workspaceMode === "schedule" ? (
            <ScheduleView
              onSelectPatient={(pid) => {
                const numericId = Number(pid);
                if (!Number.isNaN(numericId) && numericId !== selectedPatientId) {
                  setLoadingClinical(true);
                  setActiveReport(null);
                  setSelectedPatientId(numericId);
                }
                setWorkspaceMode("studio");
                setStudioTab("summary");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT PANE: PATIENT ROSTER (33% -> 4 cols) */}
              <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 lg:sticky lg:top-24">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Pacientes</h2>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {patients.length} activo(s) en cartera
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWorkspaceMode("schedule")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 px-2.5 py-1.5 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Agenda</span>
                  </button>
                </div>

                {/* Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar paciente o correo..."
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
                  />
                </div>

                {patientsError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{patientsError}</span>
                  </div>
                )}

                {/* Roster List */}
                {loadingPatients ? (
                  <div className="space-y-2.5">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                    ))}
                  </div>
                ) : patients.length === 0 ? (
                  <div className="text-center py-10 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
                    <Users className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-800">Sin pacientes aún</p>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                      Asocia una cuenta existente o registra un nuevo paciente.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenPatientModal}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Agregar paciente</span>
                    </button>
                  </div>
                ) : filteredPatients.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    Sin coincidencias para &ldquo;{searchTerm}&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[540px] overflow-y-auto pr-0.5">
                    {filteredPatients.map((patient) => {
                      const isSelected = patient.id === selectedPatientId;
                      const displayName = getPatientDisplayName(patient);
                      return (
                        <button
                          key={patient.id}
                          type="button"
                          onClick={() => {
                            if (patient.id !== selectedPatientId) {
                              setLoadingClinical(true);
                              setActiveReport(null);
                              setSelectedPatientId(patient.id);
                            }
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected
                              ? "bg-emerald-50/70 border-emerald-400"
                              : "bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/60"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center font-bold text-xs shrink-0 border ${
                                isSelected
                                  ? "bg-emerald-600 text-white border-emerald-600"
                                  : "bg-slate-100 text-slate-700 border-slate-200"
                              }`}
                            >
                              {patient.avatar_url ? (
                                <img
                                  src={patient.avatar_url}
                                  alt={displayName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                displayName.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {displayName}
                              </p>
                              <p className="text-xs text-slate-500 truncate">{patient.email}</p>
                            </div>
                          </div>

                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? "text-emerald-700" : "text-slate-300"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* RIGHT PANE: TABBED PATIENT CLINICAL STUDIO (67% -> 8 cols) */}
              <section className="lg:col-span-8 space-y-6">
                {!selectedPatient ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                      <Stethoscope className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Selecciona un paciente del directorio
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                      Explora su somatocarta Heath-Carter, registra evaluaciones antropométricas ISAK o exporta su informe clínico en PDF.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Patient Clinical Header + Tabs */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-base flex items-center justify-center shrink-0">
                            {selectedPatient.avatar_url ? (
                              <img
                                src={selectedPatient.avatar_url}
                                alt={getPatientDisplayName(selectedPatient)}
                                className="w-full h-full object-cover rounded-2xl"
                              />
                            ) : (
                              getPatientDisplayName(selectedPatient).slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <h2 className="text-lg font-bold text-slate-900 truncate">
                              {getPatientDisplayName(selectedPatient)}
                            </h2>
                            <p className="text-xs text-slate-500 truncate tabular-nums">
                              @{selectedPatient.username} · {selectedPatient.email} · ID #{selectedPatient.id}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {latestAssessment && (
                            <button
                              type="button"
                              disabled={downloadingPdf}
                              onClick={() => handleDownloadPdf(activeAssessmentId || latestAssessment.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {!isClinicalUnlocked ? (
                                <Lock className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <FileDown className="w-4 h-4 text-emerald-600" />
                              )}
                              <span>{downloadingPdf ? "Generando..." : "Descargar PDF"}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setStudioTab("new_assessment")}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <ClipboardList className="w-4 h-4" />
                            <span>Nueva Evaluación</span>
                          </button>
                        </div>
                      </div>

                      {/* 3 Crisp Studio Tabs */}
                      <div className="flex items-center gap-2 overflow-x-auto pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setStudioTab("summary")}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            studioTab === "summary"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                              : "text-slate-600 hover:bg-slate-100 border border-transparent"
                          }`}
                        >
                          <Compass className="w-4 h-4" />
                          <span>Resumen & Somatocarta</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setStudioTab("new_assessment")}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            studioTab === "new_assessment"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                              : "text-slate-600 hover:bg-slate-100 border border-transparent"
                          }`}
                        >
                          <ClipboardList className="w-4 h-4" />
                          <span>Nueva Evaluación ISAK</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setStudioTab("history")}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            studioTab === "history"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                              : "text-slate-600 hover:bg-slate-100 border border-transparent"
                          }`}
                        >
                          <FileText className="w-4 h-4" />
                          <span>Historial & Reporte PDF ({assessments.length})</span>
                        </button>
                      </div>
                    </div>

                    {/* TAB 1: RESUMEN & SOMATOCARTA */}
                    {studioTab === "summary" && (
                      <div className="space-y-6">
                        {loadingClinical ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                              {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-24 bg-white rounded-2xl border border-slate-200/80 animate-pulse" />
                              ))}
                            </div>
                            <div className="h-80 bg-white rounded-2xl border border-slate-200/80 animate-pulse" />
                          </div>
                        ) : assessments.length === 0 ? (
                          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                              <Activity className="w-6 h-6" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                              Sin evaluaciones registradas para {getPatientDisplayName(selectedPatient)}
                            </h3>
                            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto mb-5">
                              Registra la primera toma de pliegues, perímetros y diámetros ISAK para proyectar su somatocarta y composición corporal.
                            </p>
                            <button
                              type="button"
                              onClick={() => setStudioTab("new_assessment")}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                            >
                              <ClipboardList className="w-4 h-4" />
                              <span>Iniciar Primera Evaluación ISAK</span>
                            </button>
                          </div>
                        ) : (
                          <>
                            {/* 4 KPI Strip */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                              <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-medium text-slate-500">Consultas</span>
                                  <Activity className="w-4 h-4 text-emerald-600" />
                                </div>
                                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                                  {assessments.length}
                                </p>
                              </div>

                              <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-medium text-slate-500">Peso Actual</span>
                                  <Scale className="w-4 h-4 text-emerald-600" />
                                </div>
                                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                                  {latestAssessment?.measurements?.weight
                                    ? `${latestAssessment.measurements.weight} kg`
                                    : "N/D"}
                                </p>
                              </div>

                              <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-medium text-slate-500">Grasa Corporal</span>
                                  <Heart className="w-4 h-4 text-amber-600" />
                                </div>
                                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                                  {latestResult?.body_fat_percentage != null
                                    ? `${latestResult.body_fat_percentage.toFixed(1)}%`
                                    : "N/D"}
                                </p>
                              </div>

                              <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-medium text-slate-500">Última Toma</span>
                                  <Calendar className="w-4 h-4 text-blue-600" />
                                </div>
                                <p className="text-sm font-bold text-slate-900 mt-1">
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

                            <Somatochart
                              assessments={assessments}
                              resultsByAssessmentId={resultMap}
                              activeAssessmentId={activeAssessmentId}
                              onSelectAssessment={(id) => {
                                setActiveAssessmentId(id);
                                setStudioTab("history");
                              }}
                            />

                            <BodyCompositionTrendChart
                              assessments={assessments}
                              resultsByAssessmentId={resultMap}
                            />
                          </>
                        )}
                      </div>
                    )}

                    {/* TAB 2: NUEVA EVALUACIÓN ISAK */}
                    {studioTab === "new_assessment" && (
                      <AssessmentForm
                        patientId={selectedPatient.id}
                        nutritionistId={nutritionistId}
                        onSubmit={handleAssessmentSaved}
                        onCancel={() => setStudioTab("summary")}
                      />
                    )}

                    {/* TAB 3: HISTORIAL & REPORTE PDF */}
                    {studioTab === "history" && (
                      <div className="space-y-6">
                        {loadingClinical ? (
                          <div className="h-64 bg-white rounded-2xl border border-slate-200/80 animate-pulse" />
                        ) : assessments.length === 0 ? (
                          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                            <p className="text-sm font-semibold text-slate-800">
                              No hay evaluaciones en el historial
                            </p>
                            <p className="text-xs text-slate-500 mt-1 mb-4">
                              Crea la primera evaluación ISAK para habilitar los reportes dinámicos y el PDF clínico.
                            </p>
                            <button
                              type="button"
                              onClick={() => setStudioTab("new_assessment")}
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <ClipboardList className="w-4 h-4" />
                              <span>Nueva Evaluación</span>
                            </button>
                          </div>
                        ) : (
                          <>
                            {/* Selector cronológico de consultas */}
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <h3 className="text-sm font-bold text-slate-900">
                                  Consultas Registradas ({assessments.length})
                                </h3>
                                <span className="text-xs text-slate-500">
                                  Haz clic en una consulta para ver su informe ISAK completo
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {assessments.map((item, idx) => {
                                  const isSelected = activeAssessmentId === item.id;
                                  const res = resultMap.get(item.id);
                                  const formattedDate = item.measured_at
                                    ? new Date(item.measured_at).toLocaleDateString("es-ES", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      })
                                    : "Fecha N/D";
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => setActiveAssessmentId(item.id)}
                                      className={`text-left p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                                        isSelected
                                          ? "bg-emerald-50/70 border-emerald-400"
                                          : "bg-slate-50/60 border-slate-200/80 hover:bg-white hover:border-slate-300"
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <p className="text-xs font-bold text-emerald-700 tabular-nums">
                                          Sesión #{assessments.length - idx} · {formattedDate}
                                        </p>
                                        <p className="text-xs text-slate-600 mt-0.5 tabular-nums truncate">
                                          Peso: {item.measurements?.weight ?? "N/D"} kg
                                          {res?.body_fat_percentage != null
                                            ? ` · Grasa: ${res.body_fat_percentage.toFixed(1)}%`
                                            : ""}
                                        </p>
                                      </div>
                                      <span className="text-xs font-semibold text-slate-500 shrink-0">
                                        {isSelected ? "Activa" : "Ver"}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {loadingReport ? (
                              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                                Generando informe ISAK dinámico...
                              </div>
                            ) : activeReport ? (
                              <DynamicIsakReportCard
                                report={activeReport}
                                onDownloadPdf={() => handleDownloadPdf(activeReport.assessment_id)}
                                downloadingPdf={downloadingPdf}
                              />
                            ) : null}
                          </>
                        )}
                      </div>
                    )}
                  </>
                )}
              </section>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: INSCRIBIR / ASOCIAR PACIENTE */}
      {showPatientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200/80 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Agregar Paciente</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Asocia una cuenta existente o registra un nuevo paciente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPatientModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => {
                  setModalMode("assign");
                  setModalError(null);
                  setModalSuccess(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  modalMode === "assign"
                    ? "bg-white text-emerald-700"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Ya tiene cuenta</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalMode("register");
                  setModalError(null);
                  setModalSuccess(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  modalMode === "register"
                    ? "bg-white text-emerald-700"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Registrar nuevo</span>
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {modalSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{modalSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmitPatientModal} className="space-y-4">
              {modalMode === "assign" ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Correo electrónico del paciente
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="paciente@correo.com"
                    value={assignEmail}
                    onChange={(e) => setAssignEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nombre de usuario
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="juan_perez"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="paciente@correo.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Contraseña temporal (mínimo 6 caracteres)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPatientModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingModal}
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submittingModal
                    ? "Procesando..."
                    : modalMode === "assign"
                      ? "Asociar Paciente"
                      : "Crear y Asociar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};