import React, { useState, useEffect } from 'react';
import { Flame, Utensils, Calendar, User } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import type { MealsResponse } from '../../../types/meal';
import type { UserProfileResponse } from '../../../types/profile';
import { adminService } from '../services/adminService';

export const MealsPage: React.FC = () => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [profiles, setProfiles] = useState<UserProfileResponse[]>([]);
  const [targetUserId, setTargetUserId] = useState<string>('3');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const [dailyData, setDailyData] = useState<MealsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminService
      .getAllProfiles()
      .then((list) => {
        if (active) {
          setProfiles(list);
          if (list.length > 0) {
            setTargetUserId((prev) =>
              list.some((p) => String(p.user_id) === prev) ? prev : String(list[0].user_id)
            );
          }
        }
      })
      .catch(() => {
        // Manual ID fallback remains active
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const userIdNum = Number(targetUserId);
    if (!targetUserId || isNaN(userIdNum) || userIdNum <= 0) {
      const invalidTimer = setTimeout(() => {
        setDailyData(null);
        setError('Introduce o selecciona un usuario válido para consultar.');
      }, 0);
      return () => clearTimeout(invalidTimer);
    }

    let isMounted = true;

    const loadUserMeals = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await adminService.getUserMealsForAdmin(userIdNum, selectedDate);

        if (isMounted) {
          setDailyData(data);
          if (!data?.meals || Object.keys(data.meals).length === 0) {
            setError('El usuario no ha registrado ingesta en la fecha seleccionada.');
          }
        }
      } catch {
        if (isMounted) {
          setDailyData(null);
          setError('No se encontraron registros para este usuario en la fecha seleccionada.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const delayDebounce = setTimeout(() => {
      void loadUserMeals();
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(delayDebounce);
    };
  }, [targetUserId, selectedDate]);

  return (
    <AdminLayout pageTitle="Auditoría Nutricional">
      <div className="space-y-6">
        {/* Filter Toolbar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mb-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Usuario a Consultar</span>
            </label>
            {profiles.length > 0 ? (
              <select
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500"
              >
                {profiles.map((p) => (
                  <option key={p.user_id} value={String(p.user_id)}>
                    @{p.user.username} (ID {p.user_id} · {p.user.role})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                min="1"
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                placeholder="Ej: 3"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 tabular-nums"
              />
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Fecha del Registro</span>
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 tabular-nums"
            />
          </div>

          <div className="bg-amber-50/70 border border-amber-200/80 px-4 py-2.5 rounded-xl flex justify-between items-center tabular-nums">
            <span className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              Balance Diario
            </span>
            <span className="text-lg font-bold text-amber-900">
              {dailyData?.day_total_macros?.calories ?? 0}{' '}
              <span className="text-xs font-medium text-amber-700">
                / {dailyData?.user_goals?.calories ?? 0} kcal
              </span>
            </span>
          </div>
        </div>

        {loading && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 text-slate-500 text-sm font-medium">
            Cargando bitácora nutricional...
          </div>
        )}

        {error && !loading && (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500 text-sm">
            <Utensils className="w-7 h-7 text-slate-300 mx-auto mb-2" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {!loading && dailyData && Object.keys(dailyData.meals).length > 0 && (
          <div className="space-y-6">
            {/* 4 Macro KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <span className="text-xs text-slate-500 font-medium block mb-1">Calorías</span>
                <span className="text-2xl font-bold text-slate-900">
                  {dailyData.day_total_macros?.calories ?? 0}
                </span>
                <span className="text-xs text-slate-400 block mt-1">
                  Meta: {dailyData.user_goals?.calories ?? 0} kcal
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <span className="text-xs text-slate-500 font-medium block mb-1">Proteínas</span>
                <span className="text-2xl font-bold text-rose-700">
                  {dailyData.day_total_macros?.protein ?? 0}g
                </span>
                <span className="text-xs text-slate-400 block mt-1">
                  Meta: {dailyData.user_goals?.protein ?? 0}g
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <span className="text-xs text-slate-500 font-medium block mb-1">
                  Carbohidratos
                </span>
                <span className="text-2xl font-bold text-amber-700">
                  {dailyData.day_total_macros?.carbs ?? 0}g
                </span>
                <span className="text-xs text-slate-400 block mt-1">
                  Meta: {dailyData.user_goals?.carbs ?? 0}g
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                <span className="text-xs text-slate-500 font-medium block mb-1">Grasas</span>
                <span className="text-2xl font-bold text-emerald-700">
                  {dailyData.day_total_macros?.fats ?? 0}g
                </span>
                <span className="text-xs text-slate-400 block mt-1">
                  Meta: {dailyData.user_goals?.fats ?? 0}g
                </span>
              </div>
            </div>

            {/* Bloques por comida */}
            {Object.entries(dailyData.meals).map(([mealType, summary]) => (
              <div
                key={mealType}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden"
              >
                <div className="bg-slate-50/70 px-6 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div className="flex items-center gap-2.5">
                    <h4 className="font-bold text-slate-900 capitalize">{mealType}</h4>
                    <span className="text-xs font-semibold text-slate-600 tabular-nums">
                      · {summary.total_macros.calories} kcal
                    </span>
                  </div>
                  <div className="flex gap-3 text-xs font-semibold tabular-nums text-slate-600">
                    <span className="text-rose-700">P: {summary.total_macros.protein}g</span>
                    <span className="text-amber-700">C: {summary.total_macros.carbs}g</span>
                    <span className="text-emerald-700">G: {summary.total_macros.fats}g</span>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {summary.foods_consumed.length === 0 ? (
                    <div className="p-6 text-xs text-slate-400 text-center">
                      No hay alimentos registrados en este bloque.
                    </div>
                  ) : (
                    summary.foods_consumed.map((food) => (
                      <div
                        key={food.id}
                        className="px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-sm hover:bg-slate-50/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold text-slate-900 capitalize">
                            {food.food_name}
                          </span>
                          <span className="text-xs text-slate-500 tabular-nums">
                            · {food.grams}g
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs font-medium items-center tabular-nums">
                          <span className="text-slate-900 font-bold">
                            {food.calories ?? 0} kcal
                          </span>
                          <span className="text-rose-700">P: {food.protein}g</span>
                          <span className="text-amber-700">C: {food.carbs}g</span>
                          <span className="text-emerald-700">G: {food.fats}g</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};