import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import type { MealsResponse } from '../../../types/meal';
import { adminService } from '../services/adminService';

export const MealsPage: React.FC = () => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Estados de control
  const [targetUserId, setTargetUserId] = useState<string>('1');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  
  // Estados de la API
  const [dailyData, setDailyData] = useState<MealsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Efecto para controlar la carga de datos con limpieza (cleanup) y debounce
  useEffect(() => {
    const userIdNum = Number(targetUserId);
    if (!targetUserId || isNaN(userIdNum) || userIdNum <= 0) {
      setDailyData(null);
      setError('Por favor, introduce un ID de usuario válido para iniciar la auditoría.');
      return;
    }

    let isMounted = true;

    const loadUserMeals = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await adminService.getUserMealsForAdmin(userIdNum, selectedDate);
        
        if (isMounted) {
          setDailyData(data);
          // Si el objeto de comidas viene vacío
          if (!data?.meals || Object.keys(data.meals).length === 0) {
            setError('El usuario no ha registrado ninguna ingesta en la fecha seleccionada.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setDailyData(null);
          setError('No se encontraron registros para este usuario en la fecha seleccionada o el ID no existe.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const delayDebounce = setTimeout(() => {
      loadUserMeals();
    }, 350); // Un poquitito más de margen para la escritura natural

    return () => {
      isMounted = false;
      clearTimeout(delayDebounce);
    };
  }, [targetUserId, selectedDate]);

  return (
    <AdminLayout pageTitle="Auditoría de Ingesta por Usuario">
      
      {/* 🛠️ Barra de herramientas con filtros */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        
        {/* Filtro 1: ID del Usuario */}
        <div>
          <label className="text-xs font-bold text-slate-500 block uppercase mb-1.5 tracking-wide">
            ID del Usuario a Consultar
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 text-sm">👤</span>
            <input
              type="number"
              min="1"
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              placeholder="Ej: 1"
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white outline-none transition-all focus:border-slate-400"
            />
          </div>
        </div>

        {/* Filtro 2: Calendario */}
        <div>
          <label className="text-xs font-bold text-slate-500 block uppercase mb-1.5 tracking-wide">
            Fecha del Registro
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white outline-none transition-all focus:border-slate-400"
          />
        </div>

        {/* Resumen rápido / KPI de rendimiento del día */}
        <div className="bg-amber-50/60 border border-amber-200 p-3 rounded-lg flex justify-between items-center md:justify-end md:gap-4">
          <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Balance Diario:</span>
          <span className="text-xl font-black text-amber-900">
            {dailyData?.day_total_macros?.calories ?? 0} <span className="text-xs font-bold text-amber-700">/ {dailyData?.user_goals?.calories ?? 0} kcal</span>
          </span>
        </div>
      </div>

      {/* ⏳ Estado de Carga */}
      {loading && (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 text-slate-500 font-medium animate-pulse shadow-sm">
          🔄 Sincronizando bitácora nutricional desde FastAPI...
        </div>
      )}

      {/* ⚠️ Mensaje Informativo o de Error */}
      {error && !loading && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-12 text-center text-slate-500 font-medium shadow-sm">
          {error.includes('introduce') ? '✍️' : '📭'} {error}
        </div>
      )}

      {/* 📋 Renderizado de comidas */}
      {!loading && dailyData && Object.keys(dailyData.meals).length > 0 && (
        <div className="space-y-6">
          
          {/* 📊 Comparativa Avanzada de Metas (Consumido vs Objetivo) */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="p-3 bg-slate-50 rounded-lg text-center">
              <span className="text-xs text-slate-500 block font-bold uppercase tracking-wider mb-1">Calorías</span>
              <span className="text-lg font-black text-slate-800">{dailyData.day_total_macros?.calories ?? 0}</span>
              <span className="text-xs text-slate-400 block border-t mt-1 pt-1">Meta: {dailyData.user_goals?.calories ?? 0} kcal</span>
            </div>

            <div className="p-3 bg-rose-50/50 rounded-lg text-center">
              <span className="text-xs text-rose-500 block font-bold uppercase tracking-wider mb-1">Proteínas</span>
              <span className="text-lg font-black text-rose-700">{dailyData.day_total_macros?.protein ?? 0}g</span>
              <span className="text-xs text-rose-400 block border-t border-rose-100 mt-1 pt-1">Meta: {dailyData.user_goals?.protein ?? 0}g</span>
            </div>

            <div className="p-3 bg-amber-50/50 rounded-lg text-center">
              <span className="text-xs text-amber-600 block font-bold uppercase tracking-wider mb-1">Carbohidratos</span>
              <span className="text-lg font-black text-amber-700">{dailyData.day_total_macros?.carbs ?? 0}g</span>
              <span className="text-xs text-amber-400 block border-t border-amber-100 mt-1 pt-1">Meta: {dailyData.user_goals?.carbs ?? 0}g</span>
            </div>

            <div className="p-3 bg-emerald-50/50 rounded-lg text-center">
              <span className="text-xs text-emerald-600 block font-bold uppercase tracking-wider mb-1">Grasas</span>
              <span className="text-lg font-black text-emerald-700">{dailyData.day_total_macros?.fats ?? 0}g</span>
              <span className="text-xs text-emerald-400 block border-t border-emerald-100 mt-1 pt-1">Meta: {dailyData.user_goals?.fats ?? 0}g</span>
            </div>

          </div>

          {/* Bloques de Comidas */}
          {Object.entries(dailyData.meals).map(([mealType, summary]) => (
            <div key={mealType} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
              
              {/* Encabezado del Momento */}
              <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🍴</span>
                  <h4 className="font-bold text-slate-800 capitalize tracking-wide">{mealType}</h4>
                  <span className="text-xs font-bold bg-slate-200/70 text-slate-600 px-2.5 py-0.5 rounded-full ml-1">
                    {summary.total_macros.calories} kcal
                  </span>
                </div>
                <div className="flex gap-3 text-xs font-bold">
                  <span className="bg-rose-50 text-rose-600 px-2 py-0.5 rounded border border-rose-100">P: {summary.total_macros.protein}g</span>
                  <span className="bg-amber-50 text-amber-600 px-2 py-0.5 rounded border border-amber-100">C: {summary.total_macros.carbs}g</span>
                  <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded border border-emerald-100">G: {summary.total_macros.fats}g</span>
                </div>
              </div>

              {/* Lista de alimentos consumidos */}
              <div className="divide-y divide-slate-100 bg-white">
                {summary.foods_consumed.length === 0 ? (
                  <div className="p-4 text-xs text-slate-400 text-center italic">No hay alimentos registrados en este bloque.</div>
                ) : (
                  summary.foods_consumed.map((food) => (
                    <div key={food.id} className="px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-sm hover:bg-slate-50/40 transition-colors">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800 capitalize">{food.food_name}</span>
                        <span className="text-xs font-extrabold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          {food.grams}g
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-2.5 text-xs font-medium items-center">
                        <span className="text-amber-800 font-bold bg-amber-50 px-2 py-1 rounded-md border border-amber-100/80 shadow-sm">
                          {food.calories ?? 0} kcal
                        </span>
                        <span className="text-rose-600 bg-rose-50/40 px-1.5 py-0.5 rounded">P: {food.protein}g</span>
                        <span className="text-amber-600 bg-amber-50/40 px-1.5 py-0.5 rounded">C: {food.carbs}g</span>
                        <span className="text-emerald-600 bg-emerald-50/40 px-1.5 py-0.5 rounded">G: {food.fats}g</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};