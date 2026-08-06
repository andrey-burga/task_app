import StatCard from "./StatCard"

interface DashboardStatsProps {
  stats: {
    total: number
    completed: number
    pending: number
    completionRate: number
  }
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total"
        value={stats.total}
      />

      <StatCard
        title="Pendientes"
        value={stats.pending}
      />

      <StatCard
        title="Completadas"
        value={stats.completed}
      />

      <StatCard
        title="Progreso"
        value={`${stats.completionRate}%`}
      />
    </div>
  )
}