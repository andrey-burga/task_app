import React, { useState } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Check, CheckCircle2, Lock, Sparkles, X, ArrowRight, Mail } from "lucide-react";
import { getApiErrorMessage } from "../../../api/client";
import { getEffectiveUserPlan, useAuth } from "../../../context/AuthContext";
import { billingService } from "../billingService";
import { KAWSAY_PLANS } from "../plansData";
import type { UpgradeModalOptions } from "../UpgradeModalContext";

interface UpgradeModalProps {
  isOpen: boolean;
  options: UpgradeModalOptions;
  onClose: () => void;
}

const FEATURE_TITLES: Record<string, string> = {
  ai_copilot_daily_limit: "Consultas ilimitadas con el Copiloto IA",
  finance_multiple_accounts: "Cuentas financieras y tarjetas ilimitadas",
  finance_installment_projections: "Proyección de cuotas a 6 meses",
  client_pdf_export: "Descarga de reportes ISAK en PDF",
  somatochart_history: "Historial completo de Somatocarta y recomposición",
  clinical_pdf_export: "Exportación clínica de informes ISAK en PDF",
  nutritionist_patients_limit: "Cartera ilimitada de pacientes",
};

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, options, onClose }) => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [activatingPlan, setActivatingPlan] = useState<"pro" | "clinical" | null>(null);
  const [selectedPaidPlan, setSelectedPaidPlan] = useState<"pro" | "clinical">("pro");
  const [contactSent, setContactSent] = useState(false);

  if (!isOpen) return null;

  const currentEffectivePlan = getEffectiveUserPlan(user);
  const defaultTarget: "pro" | "clinical" =
    options.requiredPlan || (user?.role === "nutritionist" ? "clinical" : "pro");
  const activeTarget = selectedPaidPlan === "clinical" || defaultTarget === "clinical"
    ? selectedPaidPlan
    : defaultTarget;

  const canActivateTrial =
    currentEffectivePlan === "free" && !user?.plan_expires_at;

  const featureTitle =
    (options.feature && FEATURE_TITLES[options.feature]) ||
    "Desbloquea todo el potencial de Kawsay";

  const handleActivateTrial = async (targetPlan: "pro" | "clinical") => {
    try {
      setActivatingPlan(targetPlan);
      const res = await billingService.activateTrial(targetPlan);
      await refreshUser();
      await queryClient.invalidateQueries();
      toast.success(res.message);
      onClose();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "No se pudo activar la prueba gratuita."));
    } finally {
      setActivatingPlan(null);
    }
  };

  const handleCommercialRequest = () => {
    setContactSent(true);
    toast.success("Solicitud registrada. Un asesor comercial de Kawsay te contactará.");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200/80 max-w-4xl w-full p-6 sm:p-8 space-y-6 my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Mejora tu plan · {defaultTarget === "clinical" ? "Requiere Kawsay Clínico" : "Disponible en Kawsay Pro"}
              </p>
              <h2 id="upgrade-modal-title" className="text-xl font-bold text-slate-900 mt-0.5">
                {featureTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {options.reason ||
                  "Activa una prueba gratuita de 7 días sin tarjeta o solicita la activación directa de tu cuenta."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Cerrar ventana de planes"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plan Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {KAWSAY_PLANS.map((plan) => {
            const isCurrent = currentEffectivePlan === plan.id;
            const isRequired = defaultTarget === plan.id;
            const isPaid = plan.id === "pro" || plan.id === "clinical";

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-5 border flex flex-col justify-between space-y-4 ${
                  isRequired
                    ? "bg-slate-900 text-white border-slate-800"
                    : "bg-slate-50/70 text-slate-900 border-slate-200/80"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold">{plan.name}</h3>
                    {isCurrent && (
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg ${
                          isRequired
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        Actual
                      </span>
                    )}
                    {!isCurrent && isRequired && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-emerald-500 text-slate-950">
                        Recomendado
                      </span>
                    )}
                  </div>

                  <div className="tabular-nums">
                    <span className="text-2xl font-bold">{plan.priceMonthly}</span>
                    <span
                      className={`text-xs ml-1 ${
                        isRequired ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {plan.cadence}
                    </span>
                  </div>

                  <p
                    className={`text-xs leading-relaxed ${
                      isRequired ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {plan.tagline}
                  </p>

                  <ul
                    className={`space-y-2 pt-3 border-t text-xs ${
                      isRequired ? "border-slate-800" : "border-slate-200/80"
                    }`}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            isRequired ? "text-emerald-400" : "text-emerald-600"
                          }`}
                        />
                        <span className={isRequired ? "text-slate-200" : "text-slate-700"}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {isPaid ? (
                  <div className="pt-2 space-y-2">
                    {canActivateTrial ? (
                      <button
                        type="button"
                        disabled={activatingPlan !== null}
                        onClick={() => handleActivateTrial(plan.id as "pro" | "clinical")}
                        className={`w-full inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                          isRequired
                            ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                            : "bg-slate-900 hover:bg-slate-800 text-white"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          {activatingPlan === plan.id
                            ? "Activando..."
                            : "Activar prueba gratuita de 7 días"}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPaidPlan(plan.id as "pro" | "clinical");
                          handleCommercialRequest();
                        }}
                        className={`w-full inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          isRequired
                            ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                            : "bg-slate-900 hover:bg-slate-800 text-white"
                        }`}
                      >
                        <span>{isCurrent ? "Plan activo" : `Seleccionar ${plan.name}`}</span>
                        {!isCurrent && <ArrowRight className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="pt-2">
                    <div className="h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-xs font-medium text-slate-500">
                      {isCurrent ? "Tu plan actual" : "Incluido gratis"}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Commercial / Payment Gateway Ready Strip */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {contactSent ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Mail className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <p className="font-semibold text-slate-900">
                {contactSent
                  ? `Solicitud registrada para ${activeTarget === "clinical" ? "Kawsay Clínico" : "Kawsay Pro"}`
                  : "Activación empresarial y pasarela de pago (Stripe / Mercado Pago / Wompi)"}
              </p>
              <p className="text-slate-500 mt-0.5">
                {contactSent
                  ? `Enviamos las instrucciones de activación a ${user?.email || "tu correo"} o puedes escribirnos a ventas@kawsay.app.`
                  : "¿Necesitas facturación anual, licencias para clínica o activar tu suscripción directamente?"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCommercialRequest}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Solicitar activación / Contacto comercial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
