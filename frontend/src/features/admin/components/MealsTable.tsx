import React from 'react';
import type { AdminMeal } from '../../../types/admin';

interface MealsTableProps {
  meals: AdminMeal[];
}

export const MealsTable: React.FC<MealsTableProps> = ({ meals }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
              <th className="px-6 py-4">Usuario</th>
              <th className="px-6 py-4">Alimento / Comida</th>
              <th className="px-6 py-4">Fecha</th>
              <th className="px-6 py-4 text-center">Calorías</th>
              <th className="px-6 py-4 text-center">Proteína</th>
              <th className="px-6 py-4 text-center">Carbos</th>
              <th className="px-6 py-4 text-center">Grasas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {meals.map((meal) => (
              <tr key={meal.id} className="hover:bg-slate-50/70 transition-colors">
                {/* Nombre de la persona */}
                <td className="px-6 py-4 font-medium text-slate-900">
                  {meal.user_name}
                </td>
                
                {/* Qué comió */}
                <td className="px-6 py-4 text-slate-600 font-semibold">
                  {meal.name}
                </td>

                {/* Cuándo lo registró */}
                <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                  {meal.date}
                </td>

                {/* Calorías de la comida */}
                <td className="px-6 py-4 text-center font-bold text-amber-600 bg-amber-50/30">
                  {meal.calories} kcal
                </td>

                {/* Macronutrientes Desglosados */}
                <td className="px-6 py-4 text-center font-medium text-red-600">
                  {meal.protein}g
                </td>
                <td className="px-6 py-4 text-center font-medium text-amber-600">
                  {meal.carbs}g
                </td>
                <td className="px-6 py-4 text-center font-medium text-emerald-600">
                  {meal.fats}g
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};