import { useState } from "react";
import { Check, Pencil, Trash2, X, Timer, Calendar } from "lucide-react";
import type { Task, TaskCategory, TaskPriority } from "../../../types/task";

interface Props {
  task: Task;
  isFocused?: boolean;
  onDelete: (id: number) => void;
  onToggle: (id: number) => void;
  onEdit: (id: number, title: string) => void;
  onFocusTask?: (id: number) => void;
}

const PRIORITY_LABEL: Record<TaskPriority, { text: string; cls: string }> = {
  alta: { text: "Alta", cls: "text-rose-700 font-semibold" },
  media: { text: "Media", cls: "text-amber-700 font-semibold" },
  baja: { text: "Baja", cls: "text-slate-500 font-medium" },
};

const CATEGORY_LABEL: Record<TaskCategory, string> = {
  trabajo: "Trabajo",
  salud: "Salud/Entreno",
  finanzas: "Finanzas",
  personal: "Personal",
};

export default function TaskItem({
  task,
  isFocused = false,
  onDelete,
  onToggle,
  onEdit,
  onFocusTask,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);

  const handleSave = () => {
    if (title.trim() !== "") {
      onEdit(task.id, title.trim());
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setTitle(task.title);
      setIsEditing(false);
    }
  };

  const priorityMeta = PRIORITY_LABEL[task.priority || "media"] ?? PRIORITY_LABEL.media;
  const categoryName = CATEGORY_LABEL[task.category || "personal"] ?? "Personal";
  const todayStr = new Date().toISOString().split("T")[0];
  const isOverdue = Boolean(!task.completed && task.due_date && task.due_date < todayStr);

  return (
    <div
      className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-colors group ${
        isFocused
          ? "bg-emerald-50/40 border-emerald-400"
          : task.completed
          ? "bg-slate-50/70 border-slate-200/70"
          : "bg-white border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <label className="relative flex items-center cursor-pointer mt-0.5">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
          />
          <div
            className={`h-5 w-5 rounded-md border transition-colors flex items-center justify-center ${
              task.completed
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "border-slate-300 bg-white hover:border-emerald-500"
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
          </div>
        </label>

        <div className="flex-1 min-w-0 space-y-1">
          {!isEditing ? (
            <>
              <p
                className={`text-sm font-semibold leading-snug ${
                  task.completed ? "text-slate-400 line-through" : "text-slate-900"
                }`}
              >
                {task.title}
              </p>
              {task.description && (
                <p className="text-xs text-slate-500 line-clamp-1">{task.description}</p>
              )}

              {/* Clean inline metadata row (no static pills) */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 pt-0.5 tabular-nums">
                <span className={priorityMeta.cls}>Prioridad {priorityMeta.text}</span>
                <span className="text-slate-300">·</span>
                <span>{categoryName}</span>
                {task.due_date && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        isOverdue ? "text-rose-600 font-semibold" : "text-slate-500"
                      }`}
                    >
                      <Calendar className="w-3 h-3" />
                      {task.due_date === todayStr
                        ? "Hoy"
                        : new Date(`${task.due_date}T12:00:00`).toLocaleDateString("es-ES", {
                            day: "2-digit",
                            month: "short",
                          })}
                      {isOverdue ? " (vencida)" : ""}
                    </span>
                  </>
                )}
                {(task.focus_minutes > 0 || task.focus_sessions > 0) && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <Timer className="w-3 h-3" />
                      {task.focus_minutes} min ({task.focus_sessions})
                    </span>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={handleKeyDown}
                className="text-sm font-medium text-slate-900 border-b-2 border-emerald-600 focus:outline-none bg-transparent flex-1 py-0.5"
                autoFocus
              />
              <button
                type="button"
                onClick={handleSave}
                className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                title="Guardar"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitle(task.title);
                  setIsEditing(false);
                }}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                title="Cancelar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      {!isEditing && (
        <div className="flex items-center gap-1 shrink-0">
          {!task.completed && onFocusTask && (
            <button
              type="button"
              onClick={() => onFocusTask(task.id)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                isFocused
                  ? "bg-emerald-600 text-white"
                  : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
              }`}
              title="Vincular al temporizador de enfoque"
            >
              <Timer className="w-3 h-3" />
              <span>{isFocused ? "En foco" : "Enfocar"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            title="Editar título"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            title="Eliminar tarea"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}