import StatCard from "./StatCard";

interface DashboardStatsProps {
  stats: {
    total: number;
    completed: number;
    pending: number;
    completionRate: number;
    today_focus_minutes?: number;
  };
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Pendientes"
        value={stats.pending}
        subtitle={`De ${stats.total} totales`}
      />
      <StatCard
        title="Completadas"
        value={stats.completed}
        subtitle="Historial activo"
      />
      <StatCard
        title="Cumplimiento"
        value={`${stats.completionRate}%`}
        subtitle="Tasa general"
      />
      <StatCard
        title="Enfoque Hoy"
        value={`${stats.today_focus_minutes ?? 0} min`}
        subtitle="Bloques Pomodoro"
      />
    </div>
  );
}