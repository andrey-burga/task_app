import { api } from "../../../api/client";

export interface DailyActivityPoint {
  date: string;
  label: string;
  completed_tasks: number;
  focus_minutes: number;
}

export interface CrossPillarInsight {
  id: string;
  pillar: "nutrition" | "finance" | "productivity" | "recomposition";
  severity: "success" | "warning" | "info";
  title: string;
  description: string;
  metric_label: string;
  action_label: string;
  action_path: string;
}

export interface ApiStats {
  total_tasks?: number;
  completed_tasks?: number;
  pending_tasks?: number;
  completion_rate?: number;
  current_streak: number;
  today_focus_minutes?: number;
  total_focus_minutes?: number;
  daily_activity?: DailyActivityPoint[];
  insights?: CrossPillarInsight[];
}

export const getStats = async (): Promise<ApiStats> => {
  const response = await api.get<ApiStats>("/stats/");
  return response.data;
};