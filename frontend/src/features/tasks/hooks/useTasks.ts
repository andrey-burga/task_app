import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTasks,
  createTask,
  deleteTask,
  updateTask,
  updateTaskFields,
  recordFocusSession,
} from "../services/taskService";
import { getStats } from "../../dashboard/services/statsService";
import type { CreateTaskPayload, Task, TaskCategory, TaskPriority } from "../../../types/task";
import { getApiErrorMessage } from "../../../api/client";
import toast from "react-hot-toast";

export function calculateTaskStats(tasks: Task[]) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  const total = safeTasks.length;
  const completed = safeTasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const completionRate = total === 0 ? 0 : Math.round((completed * 100) / total);

  return { total, completed, pending, completionRate };
}

export function useTasks() {
  const queryClient = useQueryClient();

  const { data: apiTasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: getTasks,
  });

  const { data: apiStats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: getStats,
  });

  const tasks = useMemo(() => {
    if (!apiTasks) return [];
    if (Array.isArray(apiTasks)) return apiTasks;
    if (
      typeof apiTasks === "object" &&
      "tasks" in apiTasks &&
      Array.isArray((apiTasks as { tasks?: Task[] }).tasks)
    ) {
      return (apiTasks as { tasks?: Task[] }).tasks ?? [];
    }
    return [];
  }, [apiTasks]);

  const localStats = useMemo(() => calculateTaskStats(tasks), [tasks]);

  const stats = useMemo(() => {
    return {
      ...localStats,
      current_streak: apiStats?.current_streak ?? 0,
      today_focus_minutes: apiStats?.today_focus_minutes ?? 0,
      total_focus_minutes: apiStats?.total_focus_minutes ?? 0,
      daily_activity: apiStats?.daily_activity ?? [],
      insights: apiStats?.insights ?? [],
    };
  }, [localStats, apiStats]);

  const addTaskMutation = useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Tarea creada");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "No se pudo crear la tarea")),
  });

  const removeTaskMutation = useMutation({
    mutationFn: (taskId: number) => deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Tarea eliminada");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Error al eliminar la tarea")),
  });

  const toggleTaskMutation = useMutation({
    mutationFn: async (taskId: number) => {
      const task = tasks.find((t: Task) => t.id === taskId);
      if (!task) throw new Error("Tarea no encontrada");
      return updateTask(taskId, !task.completed);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Tarea actualizada");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Error al actualizar la tarea")),
  });

  const editTaskMutation = useMutation({
    mutationFn: ({
      taskId,
      data,
    }: {
      taskId: number;
      data: {
        title?: string;
        description?: string;
        priority?: TaskPriority;
        category?: TaskCategory;
        due_date?: string | null;
      };
    }) => updateTaskFields(taskId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Tarea actualizada");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Error al editar la tarea")),
  });

  const focusSessionMutation = useMutation({
    mutationFn: (params: { taskId?: number | null; minutes: number }) =>
      recordFocusSession(params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success(`Bloque de enfoque (+${variables.minutes} min) registrado`);
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "No se pudo registrar la sesión de enfoque")),
  });

  return {
    tasks,
    loading: tasksLoading || statsLoading,
    stats,
    addTask: (
      titleOrPayload: string | CreateTaskPayload,
      description = ""
    ) => {
      const payload: CreateTaskPayload =
        typeof titleOrPayload === "string"
          ? { title: titleOrPayload, description }
          : titleOrPayload;
      addTaskMutation.mutate(payload);
    },
    removeTask: (taskId: number) => removeTaskMutation.mutate(taskId),
    toggleTask: (taskId: number) => toggleTaskMutation.mutate(taskId),
    editTask: (
      taskId: number,
      titleOrData:
        | string
        | {
            title?: string;
            description?: string;
            priority?: TaskPriority;
            category?: TaskCategory;
            due_date?: string | null;
          }
    ) => {
      const data =
        typeof titleOrData === "string" ? { title: titleOrData } : titleOrData;
      editTaskMutation.mutate({ taskId, data });
    },
    logFocusSession: (taskId: number | null, minutes: number) =>
      focusSessionMutation.mutateAsync({ taskId, minutes }),
    isLoggingFocus: focusSessionMutation.isPending,
  };
}