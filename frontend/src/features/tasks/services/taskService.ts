import { api } from "../../../api/client";
import type { CreateTaskPayload, Task, TaskCategory, TaskPriority } from "../../../types/task";

export async function getTasks(): Promise<Task[]> {
  const response = await api.get<Task[]>("/tasks/");
  return response.data;
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const response = await api.post<Task>("/tasks/", payload);
  return response.data;
}

export async function deleteTask(taskId: number): Promise<void> {
  await api.delete(`/tasks/${taskId}/`);
}

export async function updateTask(taskId: number, completed: boolean): Promise<Task> {
  const response = await api.patch<Task>(`/tasks/${taskId}/`, { completed });
  return response.data;
}

export async function updateTaskFields(
  taskId: number,
  data: {
    title?: string;
    description?: string;
    completed?: boolean;
    priority?: TaskPriority;
    category?: TaskCategory;
    due_date?: string | null;
  }
): Promise<Task> {
  const response = await api.patch<Task>(`/tasks/${taskId}/`, data);
  return response.data;
}

export async function recordFocusSession(params: {
  taskId?: number | null;
  minutes: number;
}): Promise<{
  session: {
    id: number;
    user_id: number;
    task_id: number | null;
    minutes: number;
    completed_at: string;
    date: string;
  };
  task: Task | null;
}> {
  const endpoint = params.taskId ? `/tasks/${params.taskId}/focus` : "/tasks/focus";
  const response = await api.post(endpoint, {
    minutes: params.minutes,
    task_id: params.taskId ?? null,
  });
  return response.data;
}