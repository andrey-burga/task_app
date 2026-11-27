interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
}

export default function StatCard({ title, value, subtitle }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</h3>
      <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500 tabular-nums">{subtitle}</p>}
    </div>
  );
}