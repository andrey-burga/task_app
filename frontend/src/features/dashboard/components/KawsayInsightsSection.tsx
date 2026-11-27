import React from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Utensils,
  Wallet,
} from "lucide-react";
import type { CrossPillarInsight } from "../services/statsService";

interface KawsayInsightsSectionProps {
  insights: CrossPillarInsight[];
}

const PILLAR_ICON: Record<CrossPillarInsight["pillar"], React.ReactNode> = {
  nutrition: <Utensils className="w-4 h-4" />,
  finance: <Wallet className="w-4 h-4" />,
  recomposition: <Activity className="w-4 h-4" />,
  productivity: <CheckCircle2 className="w-4 h-4" />,
};

const SEVERITY_CARD_STYLE: Record<CrossPillarInsight["severity"], string> = {
  success: "bg-emerald-50/40 border-emerald-200/80",
  warning: "bg-amber-50/50 border-amber-200/80",
  info: "bg-white border-slate-200",
};

const SEVERITY_ICON_STYLE: Record<CrossPillarInsight["severity"], string> = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  info: "bg-slate-100 text-slate-700",
};

const SEVERITY_METRIC_STYLE: Record<CrossPillarInsight["severity"], string> = {
  success: "text-emerald-700",
  warning: "text-amber-700",
  info: "text-slate-700",
};

export const KawsayInsightsSection: React.FC<KawsayInsightsSectionProps> = ({ insights }) => {
  if (!insights || insights.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-0.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Kawsay Intelligence · Análisis Cruzado
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Correlación en tiempo real entre productividad, nutrición, ISAK y finanzas
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {insights.map((insight) => (
          <article
            key={insight.id}
            className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${
              SEVERITY_CARD_STYLE[insight.severity]
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    SEVERITY_ICON_STYLE[insight.severity]
                  }`}
                >
                  {PILLAR_ICON[insight.pillar]}
                </div>
                <span
                  className={`text-xs font-mono font-bold tabular-nums ${
                    SEVERITY_METRIC_STYLE[insight.severity]
                  }`}
                >
                  {insight.metric_label}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 leading-snug">
                {insight.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{insight.description}</p>
            </div>

            <Link
              to={insight.action_path}
              className="inline-flex items-center justify-between pt-3 border-t border-slate-200/70 text-xs font-semibold text-slate-800 hover:text-emerald-700 transition-colors"
            >
              <span>{insight.action_label}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
};
