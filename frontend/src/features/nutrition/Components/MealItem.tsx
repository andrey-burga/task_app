import type { Meal } from "../../../types/meal"
import { useState } from "react"

interface Props {
  meal: Meal
  onDelete: (id: number) => void
  onUpdateQuantity?: (id: number, grams: number) => void
}

export default function MealItem({ meal, onDelete, onUpdateQuantity }: Props) {
  const [isEditing, setIsEditing] = useState(false)
  const [grams, setGrams] = useState(meal.grams)

  const handleSave = () => {
    if (grams > 0 && onUpdateQuantity) {
      onUpdateQuantity(meal.id, grams)
      setIsEditing(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSave()
    } else if (e.key === "Escape") {
      setGrams(meal.grams)
      setIsEditing(false)
    }
  }

  // Helper refinado con bordes y tipografías más estilizadas
  const getMealTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      breakfast: "bg-amber-50 text-amber-700 border-amber-200/60",
      lunch: "bg-sky-50 text-sky-700 border-sky-200/60",
      dinner: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
      snack: "bg-purple-50 text-purple-700 border-purple-200/60",
    }
    return styles[type] || "bg-gray-50 text-gray-700 border-gray-200/60"
  }

  return (
    <div className="flex items-center justify-between p-3.5 rounded-2xl border bg-white border-gray-200/70 shadow-sm hover:border-emerald-500/30 hover:shadow-md transition-all duration-300 group">
      
      <div className="flex items-center space-x-4 flex-1 min-w-0">
        {/* 1. Badge con un look más pulido y texto limpio */}
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 border rounded-xl select-none shrink-0 ${getMealTypeBadge(meal.type)}`}>
          {meal.type === 'breakfast' ? '🌅 Desayuno' : meal.type === 'lunch' ? '☀️ Almuerzo' : meal.type === 'dinner' ? '🌙 Cena' : '🍏 Snack'}
        </span>

        {/* 2. Bloque central de información y edición */}
        <div className="flex-1 min-w-0 flex items-center justify-between pr-1 gap-2">
          <div className="truncate">
            <p className="text-sm font-bold text-gray-800 truncate transition-colors duration-200 group-hover:text-gray-900">
              {meal.foodName}
            </p>
            <p className="text-xs font-medium text-gray-400 mt-0.5">
              {meal.caloriesPer100g ? `${Math.round((meal.caloriesPer100g * meal.grams) / 100)} kcal totales` : '—'}
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {!isEditing ? (
              <div className="flex items-center space-x-1.5 h-8">
                {/* Visualización de gramos normal */}
                <span className="text-xs font-extrabold text-gray-600 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-xl">
                  {meal.grams}g
                </span>
                
                {/* Botón Editar: Aparece sutilmente con una transición suave */}
                {onUpdateQuantity && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1.5 rounded-xl text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
                    title="Editar cantidad"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-3.5 h-3.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                )}
              </div>
            ) : (
              /* Input de Edición estilizado (Inline Panel) */
              <div className="flex items-center space-x-1 bg-gray-50 rounded-xl p-1 border border-emerald-500/30 shadow-inner h-8 animate-fade-in">
                <input
                  type="number"
                  value={grams}
                  onChange={(e) => setGrams(Number(e.target.value))}
                  onKeyDown={handleKeyDown}
                  className="w-14 text-center text-xs font-bold text-gray-700 focus:outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  autoFocus
                  min="1"
                />
                <span className="text-[10px] font-bold text-gray-400 pr-1.5 select-none">g</span>
                
                {/* Guardar */}
                <button
                  onClick={handleSave}
                  className="p-1 rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-colors"
                  title="Guardar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </button>

                {/* Cancelar */}
                <button
                  onClick={() => {
                    setGrams(meal.grams)
                    setIsEditing(false)
                  }}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                  title="Cancelar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Botón Eliminar Registro */}
      <button
        onClick={() => onDelete(meal.id)}
        className="ml-1 p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 shrink-0"
        title="Eliminar alimento"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.34 6m-4.72 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
        </svg>
      </button>
    </div>
  )
}