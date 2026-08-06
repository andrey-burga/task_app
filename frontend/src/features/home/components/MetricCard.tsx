interface MetricCardProps {
  title: string;
  value: string | number | null | undefined;
  unit?: string;
  highlight?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  highlight = false,
}) => (
  <div
    className={`p-4 rounded-xl border ${
      highlight
        ? "bg-emerald-50 border-emerald-200"
        : "bg-white border-gray-100 shadow-sm"
    }`}
  >
    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
      {title}
    </span>

    <div className="mt-1 flex items-baseline">
      <span
        className={`text-2xl font-bold ${
          highlight ? "text-emerald-700" : "text-gray-900"
        }`}
      >
        {value !== null && value !== undefined && value !== ""
          ? value
          : "--"}
      </span>

      {unit && <span className="ml-1 text-sm text-gray-500">{unit}</span>}
    </div>
  </div>
);

export default MetricCard;