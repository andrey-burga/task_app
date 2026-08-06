import { useMemo } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  getTasks,
  createTask,
  deleteTask,
  updateTask,
  updateTaskFields
} from "../services/taskService"
import { getStats } from "../../dashboard/services/statsService" // Importamos tu servicio
import type { Task } from "../../../types/task"
import toast from "react-hot-toast"

export function calculateTaskStats(tasks: Task[]) {
  // 1. Blindaje por si acaso llega algo extraño aquí
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  const total = safeTasks.length;
  const completed = safeTasks.filter(task => task.completed).length;
  const pending = total - completed;
  const completionRate = total === 0 ? 0 : Math.round((completed * 100) / total);

  return { total, completed, pending, completionRate };
}

export function useTasks() {
  const queryClient = useQueryClient();

  // Query 1: Obtener las tareas de la API
  const { data: apiTasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: getTasks,
  });

  // Query 2: Obtener la racha/stats desde tu servicio tipado
  const { data: apiStats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: getStats,
  });

  //2. SEGURO CLAVE: Si la API devolvió un objeto(ej: { tasks: [...] }) o null, extraemos el array correctamente.
  const tasks = useMemo(() => {
    if (!apiTasks) return [];
    if (Array.isArray(apiTasks)) return apiTasks;
    if (typeof apiTasks === "object" && "tasks" in apiTasks && Array.isArray((apiTasks as any).tasks)) {
      return (apiTasks as any).tasks;
    }
    return [];
  }, [apiTasks]);

  // Estadísticas calculadas de manera síncrona/local pasándole el array seguro
  const localStats = useMemo(() => calculateTaskStats(tasks), [tasks]);

  // Unificamos TODO en el objeto 'stats'. 
  // TypeScript inteligentemente sabrá que ahora incluye 'current_streak'
  const stats = useMemo(() => {
    return {
      ...localStats,
      current_streak: apiStats?.current_streak || 0
    }
  }, [localStats, apiStats])

  // Mutación para Agregar Tarea
  const addTaskMutation = useMutation({
    mutationFn: ({ title, description }: { title: string; description: string }) =>
      createTask(title, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] }) // <-- Invalida para recalcular racha si aplica
      toast.success("Tarea creada")
    },
    onError: () => toast.error("No se pudo crear"),
  })

  // Mutación para Eliminar Tarea
  const removeTaskMutation = useMutation({
    mutationFn: (taskId: number) => deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] }) // <-- Invalida para actualizar estadísticas
      toast.success("Tarea eliminada")
    },
    onError: () => toast.error("Error al eliminar"),
  })

  // Mutación para Actualizar Tarea (Toggle completed)
  const toggleTaskMutation = useMutation({
    mutationFn: async (taskId: number) => {
      // Añadimos el tipo (t: Task) aquí abajo:
      const task = tasks.find((t: Task) => t.id === taskId)
      if (!task) throw new Error("Tarea no encontrada")
      return updateTask(taskId, !task.completed)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
      toast.success("Tarea actualizada")
    },
    onError: () => toast.error("Error al actualizar"),
  })

  // Mutación para Editar Título de Tarea
  const editTaskMutation = useMutation({
    mutationFn: ({ taskId, title }: { taskId: number; title: string }) =>
      updateTaskFields(taskId, { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
      toast.success("Tarea editada con éxito")
    },
    onError: () => toast.error("Error al editar la tarea"),
  })

  return {
    tasks,
    loading: tasksLoading || statsLoading, // Estará cargando mientras falte cualquiera de los dos
    stats,
    addTask: (title: string, description: string) =>
      addTaskMutation.mutate({ title, description }),
    removeTask: (taskId: number) =>
      removeTaskMutation.mutate(taskId),
    toggleTask: (taskId: number) =>
      toggleTaskMutation.mutate(taskId),
    editTask: (taskId: number, title: string) =>
      editTaskMutation.mutate({ taskId, title })
  }
}