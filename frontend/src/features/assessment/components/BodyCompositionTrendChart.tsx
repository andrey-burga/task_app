import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { TrendingUp } from "lucide-react";
import type { Assessment } from "../types/assessment";
import type { AssessmentResultData } from "./ResultsSummary";

interface BodyCompositionTrendChartProps {
  assessments: Assessment[];
  resultsByAssessmentId: Map<number, AssessmentResultData>;
}

interface TrendPoint {
  label: string;
  fullDate: string;
  weight: number;
  leanMass: number | null;
  fatMass: number | null;
  bodyFatPct: number | null;
}

export const BodyCompositionTrendChart: React.FC<BodyCompositionTrendChartProps> = ({
  assessments,
  resultsByAssessmentId,
}) => {
  const [showWeight, setShowWeight] = useState(true);
  const [showLean, setShowLean] = useState(true);
  const [showFat, setShowFat] = useState(true);

  const chartData = useMemo<TrendPoint[]>(() => {
    const chronological = [...assessments].sort((a, b) => {
      const da = a.measured_at || "";
      const db = b.measured_at || "";
      return da < db ? -1 : da > db ? 1 : a.id - b.id;
    });

    return chronological
      .filter((a) => (a.measurements?.weight ?? 0) > 0)
      .map((a, idx) => {
        const res = resultsByAssessmentId.get(a.id);
        const dateObj = a.measured_at ? new Date(a.measured_at) : null;
        return {
          label: dateObj
            ? dateObj.toLocaleDateString("es-ES", { day: "2-digit", month: "short" })
            : `#${idx + 1}`,
          fullDate: dateObj
            ? dateObj.toLocaleDateString("es-ES", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : `Sesión #${idx + 1}`,
          weight: Number((a.measurements?.weight ?? 0).toFixed(2)),
          leanMass:
            res?.lean_mass !== null && res?.lean_mass !== undefined
              ? Number(res.lean_mass.toFixed(2))
              : null,
          fatMass:
            res?.fat_mass !== null && res?.fat_mass !== undefined
              ? Number(res.fat_mass.toFixed(2))
              : null,
          bodyFatPct:
            res?.body_fat_percentage !== null && res?.body_fat_percentage !== undefined
              ? Number(res.body_fat_percentage.toFixed(1))
              : null,
        };
      });
  }, [assessments, resultsByAssessmentId]);

  const deltas = useMemo(() => {
    if (chartData.length < 2) return null;
    const first = chartData[0];
    const last = chartData[chartData.length - 1];
    return {
      weight: Number((last.weight - first.weight).toFixed(2)),
      lean:
        last.leanMass !== null && first.leanMass !== null
          ? Number((last.leanMass - first.leanMass).toFixed(2))
          : null,
      fat:
        last.fatMass !== null && first.fatMass !== null
          ? Number((last.fatMass - first.fatMass).toFixed(2))
          : null,
    };
  }, [chartData]);

  if (chartData.length < 2) {
    return null;
  }

  const fmtDelta = (val: number | null, unit = "kg") => {
    if (val === null) return "N/D";
    return `${val > 0 ? "+" : ""}${val.toFixed(1)} ${unit}`;
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Tendencia de Recomposición Corporal (kg)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Comparativa longitudinal de Peso Total, Masa Libre de Grasa y Masa Grasa.
          </p>
        </div>

        {/* Series toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowWeight((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              showWeight
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span className="w-2 h-2 rounded-sm bg-slate-400" />
            <span>Peso Total</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLean((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              showLean
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span className="w-2 h-2 rounded-sm bg-emerald-300" />
            <span>Masa Magra</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFat((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              showFat
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span className="w-2 h-2 rounded-sm bg-amber-200" />
            <span>Masa Grasa</span>
          </button>
        </div>
      </div>

      {/* Recomposition Delta Summary */}
      {deltas && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 border border-slate-200/70 rounded-lg px-3 py-2">
            <span className="text-[11px] text-slate-500 block">Δ Peso Total</span>
            <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
              {fmtDelta(deltas.weight)}
            </span>
          </div>
          <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-lg px-3 py-2">
            <span className="text-[11px] text-emerald-700 block">Δ Masa Magra</span>
            <span
              className={`text-sm font-bold font-mono tabular-nums ${
                deltas.lean !== null && deltas.lean >= 0 ? "text-emerald-700" : "text-slate-900"
              }`}
            >
              {fmtDelta(deltas.lean)}
            </span>
          </div>
          <div className="bg-amber-50/60 border border-amber-200/70 rounded-lg px-3 py-2">
            <span className="text-[11px] text-amber-800 block">Δ Masa Grasa</span>
            <span
              className={`text-sm font-bold font-mono tabular-nums ${
                deltas.fat !== null && deltas.fat <= 0 ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              {fmtDelta(deltas.fat)}
            </span>
          </div>
        </div>
      )}

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={12} />
            <YAxis stroke="#64748b" fontSize={12} domain={["auto", "auto"]} unit=" kg" />
            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                fontSize: "12px",
              }}
              labelFormatter={(_label, payload) => {
                const row = payload?.[0]?.payload as TrendPoint | undefined;
                return row
                  ? `${row.fullDate}${row.bodyFatPct !== null ? ` · ${row.bodyFatPct}% grasa` : ""}`
                  : "";
              }}
              formatter={(value, name) => [`${Number(value).toFixed(1)} kg`, String(name)]}
            />
            {showWeight && (
              <Line
                type="monotone"
                dataKey="weight"
                name="Peso Total"
                stroke="#0f172a"
                strokeWidth={2.2}
                dot={{ fill: "#0f172a", r: 4 }}
                activeDot={{ r: 6 }}
              />
            )}
            {showLean && (
              <Line
                type="monotone"
                dataKey="leanMass"
                name="Masa Magra"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ fill: "#059669", r: 4 }}
                activeDot={{ r: 6 }}
                connectNulls
              />
            )}
            {showFat && (
              <Line
                type="monotone"
                dataKey="fatMass"
                name="Masa Grasa"
                stroke="#f59e0b"
                strokeWidth={2.2}
                dot={{ fill: "#f59e0b", r: 4 }}
                activeDot={{ r: 6 }}
                connectNulls
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
