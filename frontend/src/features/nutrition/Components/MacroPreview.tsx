import { useMemo } from "react"

export interface FoodItem {
    id?: string | number
    name: string
    grams: number
    calories_per_100g: number
    protein_per_100g: number
    carbs_per_100g: number
    fats_per_100g: number
}

export function MacroPreview({ foods }: { foods: FoodItem[] }) {
    // Calculamos los totales síncronamente cada vez que cambia el array "foods"
    const preview = useMemo(() => {
        return foods.reduce(
            (acc, f) => {
                const factor = f.grams / 100
                return {
                    calories: acc.calories + (f.calories_per_100g * factor),
                    protein: acc.protein + (f.protein_per_100g * factor),
                    carbs: acc.carbs + (f.carbs_per_100g * factor),
                    fats: acc.fats + (f.fats_per_100g * factor),
                }
            },
            { calories: 0, protein: 0, carbs: 0, fats: 0 }
        )
    }, [foods])

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Vista previa de macros (Total)
                </span>
                {foods.length > 0 && (
                    <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                        ¡Listo!
                    </span>
                )}
            </div>

            <div className="grid grid-cols-2 gap-2">
                {/* Calorías */}
                <div className="col-span-2 flex items-center justify-between p-2.5 bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl text-white shadow-sm">
                    <div className="flex items-center space-x-2">
                        <span className="text-base">🔥</span>
                        <span className="text-xs font-semibold text-gray-300">Calorías Totales</span>
                    </div>
                    <span className="text-sm font-extrabold tracking-tight">
                        {preview.calories.toFixed(0)} <span className="text-[10px] text-gray-400 font-normal">kcal</span>
                    </span>
                </div>

                {/* Proteína */}
                <div className="p-2 bg-white border border-gray-100 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1">
                            <span>💪</span> Prot
                        </span>
                        <span className="text-xs font-bold text-blue-600">{preview.protein.toFixed(0)}g</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                        <div 
                            className="bg-blue-500 h-full transition-all duration-300" 
                            style={{ width: `${Math.min(preview.protein * 2, 100)}%` }} 
                        />
                    </div>
                </div>

                {/* Carbohidratos */}
                <div className="p-2 bg-white border border-gray-100 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1">
                            <span>🍞</span> Carbs
                        </span>
                        <span className="text-xs font-bold text-amber-600">{preview.carbs.toFixed(0)}g</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                        <div 
                            className="bg-amber-500 h-full transition-all duration-300" 
                            style={{ width: `${Math.min(preview.carbs * 1.5, 100)}%` }} 
                        />
                    </div>
                </div>

                {/* Grasas */}
                <div className="p-2 bg-white border border-gray-100 rounded-xl space-y-1 col-span-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1">
                            <span>🥑</span> Grasas
                        </span>
                        <span className="text-xs font-bold text-rose-600">{preview.fats.toFixed(0)}g</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                        <div 
                            className="bg-rose-500 h-full transition-all duration-300" 
                            style={{ width: `${Math.min(preview.fats * 3, 100)}%` }} 
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}