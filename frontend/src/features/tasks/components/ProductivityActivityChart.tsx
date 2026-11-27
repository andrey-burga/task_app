import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Flame, Clock } from "lucide-react";
import type { DailyActivityPoint } from "../../dashboard/services/statsService";

interface ProductivityActivityChartProps {
  dailyActivity: DailyActivityPoint[];
  currentStreak: number;
  todayFocusMinutes: number;
  totalFocusMinutes: number;
}

export const ProductivityActivityChart: React.FC<ProductivityActivityChartProps> = ({
  dailyActivity,
  currentStreak,
  todayFocusMinutes,
  totalFocusMinutes,
}) => {
  const [metric, setMetric] = useState<"focus_minutes" | "completed_tasks">("focus_minutes");
  const [hoveredDay, setHoveredDay] = useState<DailyActivityPoint | null>(null);

  const summary = useMemo(() => {
    const activeDays = dailyActivity.filter(
      (d) => d.completed_tasks > 0 || d.focus_minutes > 0
    ).length;
    const totalCompleted14d = dailyActivity.reduce((s, d) => s + d.completed_tasks, 0);
    return { activeDays, totalCompleted14d };
  }, [dailyActivity]);

  const getHeatColor = (day: DailyActivityPoint) => {
    const score = day.focus_minutes + day.completed_tasks * 15;
    if (score === 0) return "bg-slate-100 border-slate-200/70";
    if (score < 30) return "bg-emerald-200 border-emerald-300";
    if (score < 60) return "bg-emerald-400 border-emerald-500";
    return "bg-emerald-600 border-emerald-700";
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>Consistencia y Enfoque (Últimos 14 Días)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {summary.activeDays}/14 días activos · {summary.totalCompleted14d} tareas completadas ·{" "}
            {totalFocusMinutes} min totales de enfoque
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMetric("focus_minutes")}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                metric === "focus_minutes"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Minutos Enfoque
            </button>
            <button
              type="button"
              onClick={() => setMetric("completed_tasks")}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                metric === "completed_tasks"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Tareas
            </button>
          </div>
        </div>
      </div>

      {/* 14-Day Heatmap Strip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">
            {hoveredDay
              ? `${hoveredDay.label}: ${hoveredDay.completed_tasks} tarea(s) · ${hoveredDay.focus_minutes} min enfoque`
              : `Hoy: ${todayFocusMinutes} min enfoque · Racha activa: ${currentStreak} día(s)`}
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold tabular-nums">
            <Flame className="w-3.5 h-3.5" />
            {currentStreak}d
          </span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
          {dailyActivity.map((day) => (
            <button
              key={day.date}
              type="button"
              onMouseEnter={() => setHoveredDay(day)}
              onMouseLeave={() => setHoveredDay(null)}
              onFocus={() => setHoveredDay(day)}
              className="flex flex-col items-center gap-1 group cursor-pointer"
              title={`${day.label}: ${day.completed_tasks} tareas, ${day.focus_minutes} min`}
            >
              <div
                className={`w-full h-7 rounded-md border transition-transform group-hover:scale-105 ${getHeatColor(
                  day
                )}`}
              />
              <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                {day.label.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 14-Day Bar Chart */}
      <div className="w-full h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dailyActivity} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "12px",
              }}
              formatter={(value) =>
                metric === "focus_minutes"
                  ? [`${value} min`, "Enfoque"]
                  : [`${value}`, "Completadas"]
              }
            />
            <Bar
              dataKey={metric}
              fill={metric === "focus_minutes" ? "#059669" : "#0f172a"}
              radius={[4, 4, 0, 0]}
              maxBarSize={26}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
