interface StatCardProps {
    title: string
    value: string | number
    icon?: string // Un emoji o icono opcional (ej: "🔥", "💪", "🍞", "🥑")
    colorClass?: string // Clase de Tailwind para el color de fondo del icono
}

export default function NutritionStatCard({
    title,
    value,
    icon,
    colorClass = "bg-emerald-50"
}: StatCardProps) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200/60 p-5 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between">
            <div className="space-y-1">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    {title}
                </h3>
                <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
                    {value}
                </p>
            </div>
            
            {icon && (
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorClass} text-xl shrink-0 select-none`}>
                    {icon}
                </div>
            )}
        </div>
    )
}