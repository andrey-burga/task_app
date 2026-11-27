export type TaskPriority = "alta" | "media" | "baja";
export type TaskCategory = "trabajo" | "salud" | "finanzas" | "personal";

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  created_at: string;
  completed_at?: string | null;
  user_id: number;
  priority: TaskPriority;
  category: TaskCategory;
  due_date: string | null;
  focus_sessions: number;
  focus_minutes: number;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  priority?: TaskPriority;
  category?: TaskCategory;
  due_date?: string | null;
}