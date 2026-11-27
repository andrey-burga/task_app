import React, { useMemo, useState } from "react";
import { Compass, Info } from "lucide-react";
import type { Assessment } from "../types/assessment";
import type { AssessmentResultData } from "./ResultsSummary";

export interface SomatochartPoint {
  assessmentId: number;
  sessionNumber: number;
  dateLabel: string;
  fullDate: string;
  weightKg: number | null;
  bodyFatPct: number | null;
  endomorphy: number;
  mesomorphy: number;
  ectomorphy: number;
  x: number;
  y: number;
  classification: string;
}

interface SomatochartProps {
  assessments: Assessment[];
  resultsByAssessmentId: Map<number, AssessmentResultData>;
  activeAssessmentId?: number | null;
  onSelectAssessment?: (assessmentId: number) => void;
}

const SVG_WIDTH = 560;
const SVG_HEIGHT = 440;
const ORIGIN_X = SVG_WIDTH / 2; // 280
const ORIGIN_Y = 248;
const UNIT_X = 24;
const UNIT_Y = 24 / Math.sqrt(3); // ~13.8564 makes (-6,-6), (0,12), (6,-6) equilateral
const REULEAUX_RADIUS = 12 * UNIT_X; // 288

function toSvg(x: number, y: number): { sx: number; sy: number } {
  const clampedX = Math.max(-8.2, Math.min(8.2, x));
  const clampedY = Math.max(-9.5, Math.min(13.5, y));
  return {
    sx: ORIGIN_X + clampedX * UNIT_X,
    sy: ORIGIN_Y - clampedY * UNIT_Y,
  };
}

export const Somatochart: React.FC<SomatochartProps> = ({
  assessments,
  resultsByAssessmentId,
  activeAssessmentId,
  onSelectAssessment,
}) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  // Order oldest -> newest so session #1 is baseline and trajectory flows forward
  const points = useMemo<SomatochartPoint[]>(() => {
    const chronological = [...assessments].sort((a, b) => {
      const da = a.measured_at || "";
      const db = b.measured_at || "";
      return da < db ? -1 : da > db ? 1 : a.id - b.id;
    });

    const valid: SomatochartPoint[] = [];
    chronological.forEach((a, idx) => {
      const sd = a.somatotype_details;
      if (!sd || sd.classification === "Indeterminado") return;
      if (sd.endomorphy <= 0 && sd.mesomorphy <= 0 && sd.ectomorphy <= 0) return;

      const x =
        typeof sd.somatochart_x === "number"
          ? sd.somatochart_x
          : Number((sd.ectomorphy - sd.endomorphy).toFixed(2));
      const y =
        typeof sd.somatochart_y === "number"
          ? sd.somatochart_y
          : Number((2 * sd.mesomorphy - (sd.endomorphy + sd.ectomorphy)).toFixed(2));

      const res = resultsByAssessmentId.get(a.id);
      const dateObj = a.measured_at ? new Date(a.measured_at) : null;

      valid.push({
        assessmentId: a.id,
        sessionNumber: idx + 1,
        dateLabel: dateObj
          ? dateObj.toLocaleDateString("es-ES", { day: "2-digit", month: "short" })
          : `#${idx + 1}`,
        fullDate: dateObj
          ? dateObj.toLocaleDateString("es-ES", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : `Sesión #${idx + 1}`,
        weightKg: a.measurements?.weight ?? null,
        bodyFatPct: res?.body_fat_percentage ?? null,
        endomorphy: sd.endomorphy,
        mesomorphy: sd.mesomorphy,
        ectomorphy: sd.ectomorphy,
        x,
        y,
        classification: sd.classification,
      });
    });

    return valid;
  }, [assessments, resultsByAssessmentId]);

  const endoPole = toSvg(-6, -6);
  const mesoPole = toSvg(0, 12);
  const ectoPole = toSvg(6, -6);
  const endoOppositeMid = toSvg(3, 3);
  const ectoOppositeMid = toSvg(-3, 3);

  const reuleauxPath = [
    `M ${endoPole.sx.toFixed(2)} ${endoPole.sy.toFixed(2)}`,
    `A ${REULEAUX_RADIUS.toFixed(2)} ${REULEAUX_RADIUS.toFixed(2)} 0 0 1 ${mesoPole.sx.toFixed(2)} ${mesoPole.sy.toFixed(2)}`,
    `A ${REULEAUX_RADIUS.toFixed(2)} ${REULEAUX_RADIUS.toFixed(2)} 0 0 1 ${ectoPole.sx.toFixed(2)} ${ectoPole.sy.toFixed(2)}`,
    `A ${REULEAUX_RADIUS.toFixed(2)} ${REULEAUX_RADIUS.toFixed(2)} 0 0 1 ${endoPole.sx.toFixed(2)} ${endoPole.sy.toFixed(2)}`,
    "Z",
  ].join(" ");

  const focusedPoint = useMemo(() => {
    if (points.length === 0) return null;
    if (hoveredId !== null) {
      const hovered = points.find((p) => p.assessmentId === hoveredId);
      if (hovered) return hovered;
    }
    if (activeAssessmentId) {
      const active = points.find((p) => p.assessmentId === activeAssessmentId);
      if (active) return active;
    }
    return points[points.length - 1];
  }, [points, hoveredId, activeAssessmentId]);

  const trajectoryPolyline = useMemo(() => {
    if (points.length < 2) return "";
    return points
      .map((p) => {
        const pos = toSvg(p.x, p.y);
        return `${pos.sx.toFixed(1)},${pos.sy.toFixed(1)}`;
      })
      .join(" ");
  }, [points]);

  if (points.length === 0) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Somatocarta Heath-Carter (ISAK)
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">X = Ecto - Endo</span>
        </div>
        <div className="border border-dashed border-slate-200 rounded-lg py-10 px-4 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Datos insuficientes para trazar la Somatocarta
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Se requieren pliegues (tríceps, subescapular, suprailiaco, pantorrilla), diámetros
            (húmero, fémur) y perímetros (brazo flexionado, pantorrilla) completos en al menos una
            evaluación.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-600" />
            <span>Somatocarta Heath-Carter y Trayectoria</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Proyección cartesiana X = Ecto − Endo · Y = 2×Meso − (Endo + Ecto)
          </p>
        </div>

        {focusedPoint && (
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 self-start sm:self-center">
            <span className="text-slate-500">
              X <strong className="text-slate-900">{focusedPoint.x.toFixed(2)}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">
              Y <strong className="text-slate-900">{focusedPoint.y.toFixed(2)}</strong>
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* SVG SOMATOCHART */}
        <div className="lg:col-span-7 relative">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="Somatocarta Heath-Carter"
          >
            <defs>
              <radialGradient id="somatoBg" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#f8fafc" stopOpacity="0.95" />
              </radialGradient>
            </defs>

            {/* Reuleaux Triangle Outer Boundary */}
            <path
              d={reuleauxPath}
              fill="url(#somatoBg)"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />

            {/* Inner Reference Triangle */}
            <polygon
              points={`${endoPole.sx},${endoPole.sy} ${mesoPole.sx},${mesoPole.sy} ${ectoPole.sx},${ectoPole.sy}`}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Central Zone Circle (radius ~2 X-units around 0,0) */}
            <circle
              cx={ORIGIN_X}
              cy={ORIGIN_Y}
              r={UNIT_X * 1.4}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="1"
              strokeDasharray="2 3"
            />

            {/* Cartesian Axes (Horizontal & Vertical through 0,0) */}
            <line
              x1={ORIGIN_X - 7.8 * UNIT_X}
              y1={ORIGIN_Y}
              x2={ORIGIN_X + 7.8 * UNIT_X}
              y2={ORIGIN_Y}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
            <line
              x1={ORIGIN_X}
              y1={ORIGIN_Y - 12.8 * UNIT_Y}
              x2={ORIGIN_X}
              y2={ORIGIN_Y + 9.0 * UNIT_Y}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="4 3"
            />

            {/* Endomorphy & Ectomorphy Diagonal Axes */}
            <line
              x1={endoPole.sx}
              y1={endoPole.sy}
              x2={endoOppositeMid.sx}
              y2={endoOppositeMid.sy}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <line
              x1={ectoPole.sx}
              y1={ectoPole.sy}
              x2={ectoOppositeMid.sx}
              y2={ectoOppositeMid.sy}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="4 3"
            />

            {/* Origin Marker */}
            <circle cx={ORIGIN_X} cy={ORIGIN_Y} r="2.5" fill="#94a3b8" />

            {/* Zone Labels */}
            <text
              x={mesoPole.sx}
              y={mesoPole.sy - 26}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-bold tracking-wider"
            >
              MESOMORFO
            </text>
            <text
              x={mesoPole.sx}
              y={mesoPole.sy - 13}
              textAnchor="middle"
              className="fill-slate-400 text-[9.5px] font-mono"
            >
              (1 · 7 · 1)
            </text>

            <text
              x={endoPole.sx - 12}
              y={endoPole.sy + 26}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-bold tracking-wider"
            >
              ENDOMORFO
            </text>
            <text
              x={endoPole.sx - 12}
              y={endoPole.sy + 39}
              textAnchor="middle"
              className="fill-slate-400 text-[9.5px] font-mono"
            >
              (7 · 1 · 1)
            </text>

            <text
              x={ectoPole.sx + 12}
              y={ectoPole.sy + 26}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-bold tracking-wider"
            >
              ECTOMORFO
            </text>
            <text
              x={ectoPole.sx + 12}
              y={ectoPole.sy + 39}
              textAnchor="middle"
              className="fill-slate-400 text-[9.5px] font-mono"
            >
              (1 · 1 · 7)
            </text>

            {/* Sub-zone reference labels */}
            <text
              x={ORIGIN_X}
              y={ORIGIN_Y + 14}
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-semibold uppercase tracking-wider"
            >
              Central
            </text>
            <text
              x={ectoOppositeMid.sx - 36}
              y={ectoOppositeMid.sy - 4}
              textAnchor="end"
              className="fill-slate-400 text-[9px] font-medium"
            >
              Endo-Mesomorfo
            </text>
            <text
              x={endoOppositeMid.sx + 36}
              y={endoOppositeMid.sy - 4}
              textAnchor="start"
              className="fill-slate-400 text-[9px] font-medium"
            >
              Meso-Ectomorfo
            </text>
            <text
              x={ORIGIN_X}
              y={endoPole.sy + 48}
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-medium"
            >
              Endo-Ectomorfo
            </text>

            {/* Historical Trajectory Line */}
            {trajectoryPolyline && (
              <polyline
                points={trajectoryPolyline}
                fill="none"
                stroke="#059669"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="5 3"
              />
            )}

            {/* Plotted Assessment Points */}
            {points.map((pt, idx) => {
              const pos = toSvg(pt.x, pt.y);
              const isLatest = idx === points.length - 1;
              const isSelected = activeAssessmentId
                ? pt.assessmentId === activeAssessmentId
                : isLatest;
              const isHovered = hoveredId === pt.assessmentId;
              const activeNode = isSelected || isHovered;

              return (
                <g
                  key={pt.assessmentId}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredId(pt.assessmentId)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectAssessment?.(pt.assessmentId)}
                >
                  {activeNode && (
                    <circle
                      cx={pos.sx}
                      cy={pos.sy}
                      r="14"
                      fill="#059669"
                      fillOpacity="0.16"
                      stroke="#059669"
                      strokeWidth="1.2"
                    />
                  )}
                  <circle
                    cx={pos.sx}
                    cy={pos.sy}
                    r={activeNode ? 7.5 : 5.5}
                    fill={activeNode ? "#059669" : "#ffffff"}
                    stroke="#059669"
                    strokeWidth="2.2"
                  />
                  <text
                    x={pos.sx}
                    y={pos.sy - (activeNode ? 15 : 10)}
                    textAnchor="middle"
                    className={`text-[10px] font-mono font-bold ${
                      activeNode ? "fill-emerald-800" : "fill-slate-600"
                    }`}
                  >
                    #{pt.sessionNumber}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* CLINICAL READOUT & SESSION SELECTOR */}
        <div className="lg:col-span-5 space-y-4">
          {focusedPoint && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
                    Sesión #{focusedPoint.sessionNumber} · {focusedPoint.fullDate}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {focusedPoint.classification}
                  </h3>
                </div>
                {focusedPoint.sessionNumber === points[points.length - 1].sessionNumber && (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-0.5">
                    Actual
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white border border-slate-200/80 rounded-lg p-2">
                  <span className="block text-[11px] text-slate-500">Endo</span>
                  <span className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                    {focusedPoint.endomorphy}
                  </span>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-lg p-2">
                  <span className="block text-[11px] text-slate-500">Meso</span>
                  <span className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                    {focusedPoint.mesomorphy}
                  </span>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-lg p-2">
                  <span className="block text-[11px] text-slate-500">Ecto</span>
                  <span className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                    {focusedPoint.ectomorphy}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="flex justify-between bg-white border border-slate-200/80 rounded-lg px-3 py-2">
                  <span className="text-slate-500">Peso</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {focusedPoint.weightKg !== null ? `${focusedPoint.weightKg} kg` : "N/D"}
                  </span>
                </div>
                <div className="flex justify-between bg-white border border-slate-200/80 rounded-lg px-3 py-2">
                  <span className="text-slate-500">% Grasa</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {focusedPoint.bodyFatPct !== null ? `${focusedPoint.bodyFatPct}%` : "N/D"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Session Trajectory List */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
              <span>Trayectoria ({points.length} sesiones)</span>
              <span className="font-mono text-[11px] normal-case text-slate-400">
                Endo · Meso · Ecto
              </span>
            </div>
            <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
              {[...points].reverse().map((pt) => {
                const isSelected = activeAssessmentId
                  ? pt.assessmentId === activeAssessmentId
                  : pt.assessmentId === points[points.length - 1].assessmentId;

                return (
                  <button
                    key={pt.assessmentId}
                    type="button"
                    onMouseEnter={() => setHoveredId(pt.assessmentId)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => onSelectAssessment?.(pt.assessmentId)}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                      isSelected ? "bg-emerald-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        #{pt.sessionNumber} · {pt.dateLabel}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{pt.classification}</p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                      {pt.endomorphy} - {pt.mesomorphy} - {pt.ectomorphy}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 flex items-start gap-1.5 px-1">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>
              Desplazamientos hacia la zona superior indican mayor desarrollo músculo-esquelético
              relativo (Mesomorfia).
            </span>
          </p>
        </div>
      </div>
    </section>
  );
};
