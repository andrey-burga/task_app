interface DashboardStatsCombinedProps {
    taskStats: {
        total: number;
        completed: number;
        pending: number;
        current_streak?: number;
    };
    mealStats: {
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
    };
    goals: {
        kcalGoal: number;
        kcalRestantes: number;
        proteinGoal: number;
        carbsGoal: number;
        fatsGoal: number;
        caloriesPercent: number;
    };
}

export default function DashboardStatsCombined({ taskStats, mealStats, goals }: DashboardStatsCombinedProps) {
    const racha = taskStats?.current_streak || 0;

    // Helper para calcular porcentajes de macros de forma segura
    const getPercent = (current: number, goal: number) => goal > 0 ? Math.min((current / goal) * 100, 100) : 0;

    const proteinPercent = getPercent(mealStats.protein, goals.proteinGoal);
    const carbsPercent = getPercent(mealStats.carbs, goals.carbsGoal);
    const fatsPercent = getPercent(mealStats.fats, goals.fatsGoal);

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* CARD 1: RENDIMIENTO / RATAS (Productividad) */}
            <div className="bg-white border border-gray-200/70 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Productividad</span>
                    <span className="text-lg">⚡</span>
                </div>
                <div className="mt-4">
                    <h3 className="text-2xl font-black text-gray-900">
                        {taskStats.completed}<span className="text-gray-300 font-normal text-sm">/{taskStats.total}</span>
                    </h3>
                    <p className="text-[11px] text-gray-400 font-medium mt-0.5">Tareas completadas hoy</p>
                </div>
                {/* Micro barra de progreso */}
                <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div 
                        className="bg-indigo-600 h-full transition-all duration-500" 
                        style={{ width: `${getPercent(taskStats.completed, taskStats.total)}%` }}
                    />
                </div>
            </div>

            {/* CARD 2: RACHA ACTIVA */}
            <div className="bg-white border border-gray-200/70 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Enfoque</span>
                    <span className="text-lg">🔥</span>
                </div>
                <div className="mt-4">
                    <h3 className="text-2xl font-black text-gray-900">
                        {racha} {racha === 1 ? 'Día' : 'Días'}
                    </h3>
                    <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                        {racha > 0 ? "¡Racha activa, sigue así!" : "Comienza tu racha hoy"}
                    </p>
                </div>
                <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md self-start mt-3">
                    Consistencia
                </span>
            </div>

            {/* CARD 3: BALANCE ENERGÉTICO (Calorías Restantes) */}
            <div className="bg-white border border-gray-200/70 p-5 rounded-2xl shadow-xs flex flex-col justify-between md:col-span-1">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Energía</span>
                    <span className="text-lg">🥗</span>
                </div>
                <div className="mt-4">
                    <h3 className={`text-2xl font-black ${goals.kcalRestantes < 0 ? "text-red-600" : "text-gray-900"}`}>
                        {Math.round(goals.kcalRestantes)} <span className="text-xs font-semibold text-gray-400">kcal</span>
                    </h3>
                    <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                        {goals.kcalRestantes < 0 ? "Objetivo superado" : `Restantes de ${goals.kcalGoal} kcal`}
                    </p>
                </div>
                <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div 
                        className="bg-emerald-500 h-full transition-all duration-500" 
                        style={{ width: `${goals.caloriesPercent}%` }}
                    />
                </div>
            </div>

            {/* CARD 4: RESUMEN DE MACRONUTRIENTES */}
            <div className="bg-white border border-gray-200/70 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Macros Diarios</span>
                    <span className="text-xs font-bold text-gray-600">{Math.round(mealStats.calories)} kcal totales</span>
                </div>
                
                <div className="space-y-2 mt-2">
                    {/* Proteína */}
                    <div>
                        <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-0.5">
                            <span>PRO ({Math.round(mealStats.protein)}g)</span>
                            <span className="text-gray-400">{goals.proteinGoal}g</span>
                        </div>
                        <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                            <div className="bg-blue-500 h-full transition-all" style={{ width: `${proteinPercent}%` }} />
                        </div>
                    </div>

                    {/* Carbs */}
                    <div>
                        <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-0.5">
                            <span>HC ({Math.round(mealStats.carbs)}g)</span>
                            <span className="text-gray-400">{goals.carbsGoal}g</span>
                        </div>
                        <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                            <div className="bg-amber-500 h-full transition-all" style={{ width: `${carbsPercent}%` }} />
                        </div>
                    </div>

                    {/* Grasas */}
                    <div>
                        <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-0.5">
                            <span>GRA ({Math.round(mealStats.fats)}g)</span>
                            <span className="text-gray-400">{goals.fatsGoal}g</span>
                        </div>
                        <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                            <div className="bg-rose-500 h-full transition-all" style={{ width: `${fatsPercent}%` }} />
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}