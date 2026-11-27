import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, RotateCcw, CheckCircle2, Timer, Coffee } from "lucide-react";
import type { Task } from "../../../types/task";

interface FocusTimerWidgetProps {
  pendingTasks: Task[];
  selectedTaskId: number | null;
  onSelectTaskId: (taskId: number | null) => void;
  todayFocusMinutes: number;
  onSessionComplete: (taskId: number | null, minutes: number) => Promise<unknown>;
  isSaving?: boolean;
}

type TimerPreset = "25-5" | "50-10" | "custom";
type TimerPhase = "work" | "break";

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const FocusTimerWidget: React.FC<FocusTimerWidgetProps> = ({
  pendingTasks,
  selectedTaskId,
  onSelectTaskId,
  todayFocusMinutes,
  onSessionComplete,
  isSaving = false,
}) => {
  const [preset, setPreset] = useState<TimerPreset>("25-5");
  const [customWork, setCustomWork] = useState<number>(35);
  const [customBreak, setCustomBreak] = useState<number>(7);
  const [phase, setPhase] = useState<TimerPhase>("work");
  const [isRunning, setIsRunning] = useState(false);

  const workMinutes = useMemo(() => {
    if (preset === "25-5") return 25;
    if (preset === "50-10") return 50;
    return Math.max(5, Math.min(120, customWork || 25));
  }, [preset, customWork]);

  const breakMinutes = useMemo(() => {
    if (preset === "25-5") return 5;
    if (preset === "50-10") return 10;
    return Math.max(1, Math.min(30, customBreak || 5));
  }, [preset, customBreak]);

  const phaseTotalSeconds = (phase === "work" ? workMinutes : breakMinutes) * 60;
  const [secondsLeft, setSecondsLeft] = useState<number>(workMinutes * 60);
  const completingRef = useRef(false);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  // Trigger completion asynchronously when countdown reaches 0
  useEffect(() => {
    if (secondsLeft !== 0 || !isRunning || completingRef.current) return;
    completingRef.current = true;

    const timer = window.setTimeout(() => {
      setIsRunning(false);
      const finalize = async () => {
        try {
          if (phase === "work") {
            await onSessionComplete(selectedTaskId, workMinutes);
            setPhase("break");
            setSecondsLeft(breakMinutes * 60);
          } else {
            setPhase("work");
            setSecondsLeft(workMinutes * 60);
          }
        } finally {
          completingRef.current = false;
        }
      };
      void finalize();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [secondsLeft, isRunning, phase, selectedTaskId, workMinutes, breakMinutes, onSessionComplete]);

  const handleSelectPreset = (nextPreset: TimerPreset) => {
    setIsRunning(false);
    setPreset(nextPreset);
    setPhase("work");
    const mins =
      nextPreset === "25-5"
        ? 25
        : nextPreset === "50-10"
        ? 50
        : Math.max(5, Math.min(120, customWork || 25));
    setSecondsLeft(mins * 60);
  };

  const handleSwitchPhase = (nextPhase: TimerPhase) => {
    setIsRunning(false);
    setPhase(nextPhase);
    setSecondsLeft((nextPhase === "work" ? workMinutes : breakMinutes) * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft((phase === "work" ? workMinutes : breakMinutes) * 60);
  };

  const handleManualComplete = async () => {
    if (phase !== "work" || isSaving) return;
    setIsRunning(false);
    const elapsedSeconds = Math.max(60, phaseTotalSeconds - secondsLeft);
    const loggedMinutes = Math.max(1, Math.min(workMinutes, Math.round(elapsedSeconds / 60)));
    await onSessionComplete(selectedTaskId, loggedMinutes);
    setPhase("break");
    setSecondsLeft(breakMinutes * 60);
  };

  const handleCustomWorkChange = (val: number) => {
    setIsRunning(false);
    setCustomWork(val);
    const safe = Math.max(5, Math.min(120, val || 25));
    if (phase === "work") {
      setSecondsLeft(safe * 60);
    }
  };

  const handleCustomBreakChange = (val: number) => {
    setIsRunning(false);
    setCustomBreak(val);
    const safe = Math.max(1, Math.min(30, val || 5));
    if (phase === "break") {
      setSecondsLeft(safe * 60);
    }
  };

  const progressPct =
    phaseTotalSeconds > 0
      ? Math.min(100, Math.max(0, ((phaseTotalSeconds - secondsLeft) / phaseTotalSeconds) * 100))
      : 0;

  const linkedTask = pendingTasks.find((t) => t.id === selectedTaskId) ?? null;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            {phase === "work" ? <Timer className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Temporizador de Enfoque</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              Hoy acumulado: <strong className="text-slate-800">{todayFocusMinutes} min</strong>
            </p>
          </div>
        </div>

        {/* Phase Toggle */}
        <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => handleSwitchPhase("work")}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              phase === "work" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
            }`}
          >
            Enfoque
          </button>
          <button
            type="button"
            onClick={() => handleSwitchPhase("break")}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              phase === "break" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
            }`}
          >
            Descanso
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => handleSelectPreset("25-5")}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
            preset === "25-5"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
          }`}
        >
          25 / 5 min
        </button>
        <button
          type="button"
          onClick={() => handleSelectPreset("50-10")}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
            preset === "50-10"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
          }`}
        >
          50 / 10 min
        </button>
        <button
          type="button"
          onClick={() => handleSelectPreset("custom")}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            preset === "custom"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
          }`}
        >
          Personalizado
        </button>
      </div>

      {preset === "custom" && (
        <div className="grid grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <label className="text-[11px] font-semibold text-slate-600">
            Enfoque (min)
            <input
              type="number"
              min={5}
              max={120}
              value={customWork}
              onChange={(e) => handleCustomWorkChange(Number(e.target.value))}
              className="mt-1 w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-mono text-slate-900 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="text-[11px] font-semibold text-slate-600">
            Descanso (min)
            <input
              type="number"
              min={1}
              max={30}
              value={customBreak}
              onChange={(e) => handleCustomBreakChange(Number(e.target.value))}
              className="mt-1 w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-mono text-slate-900 outline-none focus:border-emerald-500"
            />
          </label>
        </div>
      )}

      {/* Clock Display */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5 text-center space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {phase === "work" ? "Bloque de Enfoque Activo" : "Pausa de Recuperación"}
        </p>
        <div className="text-4xl sm:text-5xl font-bold font-mono text-slate-900 tabular-nums tracking-tight">
          {formatClock(secondsLeft)}
        </div>
        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              phase === "work" ? "bg-emerald-600" : "bg-amber-500"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Task Linkage */}
      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
          Tarea vinculada
        </label>
        <select
          value={selectedTaskId ?? ""}
          onChange={(e) => onSelectTaskId(e.target.value ? Number(e.target.value) : null)}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-emerald-500 cursor-pointer"
        >
          <option value="">Sesión libre (sin tarea vinculada)</option>
          {pendingTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} ({t.focus_minutes || 0} min)
            </option>
          ))}
        </select>
        {linkedTask && (
          <p className="text-[11px] text-emerald-700 tabular-nums">
            {linkedTask.focus_sessions || 0} sesión(es) · {linkedTask.focus_minutes || 0} min
            acumulados en esta tarea
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsRunning((prev) => !prev)}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            isRunning
              ? "bg-amber-500 hover:bg-amber-600 text-white"
              : "bg-emerald-600 hover:bg-emerald-700 text-white"
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isRunning ? "Pausar" : "Iniciar"}</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="p-2.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          title="Reiniciar reloj"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {phase === "work" && (
          <button
            type="button"
            onClick={handleManualComplete}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            title="Registrar bloque completado ahora"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Registrar</span>
          </button>
        )}
      </div>
    </section>
  );
};
