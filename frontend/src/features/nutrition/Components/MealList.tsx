import type { Meal } from "../../../types/meal"
import MealItem from "./MealItem"

interface Props {
  meals: Meal[]
  onDelete: (id: number) => void
  onUpdateQuantity?: (id: number, grams: number) => void
}

export default function MealList({ meals, onDelete, onUpdateQuantity }: Props) {
  return (
    <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1.5 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
      {meals.length === 0 ? (
        /* Estado vacío refinado con look moderno */
        <div className="flex flex-col items-center justify-center py-14 px-4 border-2 border-dashed border-gray-200/70 rounded-2xl text-center bg-gray-50/30">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-3.5 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
            </svg>
          </div>
          <p className="text-sm font-bold text-gray-700">Sin registros por ahora</p>
          <p className="text-xs font-medium text-gray-400 mt-1 max-w-[240px] leading-relaxed">
            Comienza buscando y agregando un alimento para ver el desglose en esta sección.
          </p>
        </div>
      ) : (
        /* Lista de alimentos consumidos con transiciones fluidas */
        <div className="space-y-2.5 animate-fade-in">
          {meals.map((meal) => (
            <div
              key={meal.id}
              className="transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <MealItem
                meal={meal}
                onDelete={onDelete}
                onUpdateQuantity={onUpdateQuantity}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}