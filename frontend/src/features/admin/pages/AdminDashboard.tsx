import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, Activity, Utensils, Flame, Database, ArrowRight } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import type { UserProfileResponse } from '../../../types/profile';
import { adminService } from '../services/adminService';
import { getApiErrorMessage } from '../../../api/client';

export const AdminDashboard: React.FC = () => {
  const [profiles, setProfiles] = useState<UserProfileResponse[]>([]);
  const [foodsCount, setFoodsCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadDashboardData = async () => {
      try {
        const [profilesData, foodsData] = await Promise.all([
          adminService.getAllProfiles(),
          adminService.getAllFoods(),
        ]);
        if (active) {
          setProfiles(profilesData);
          setFoodsCount(foodsData.length);
        }
      } catch {
        if (active) setError('Error al compilar las métricas del Dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadDashboardData();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (userId: number, newStatus: 'active' | 'inactive') => {
    try {
      setUpdatingId(userId);
      await adminService.updateUserStatus(userId, newStatus);

      setProfiles((prevProfiles) =>
        prevProfiles.map((p) =>
          p.user.id === userId ? { ...p, user: { ...p.user, status: newStatus } } : p
        )
      );
      toast.success(`Estado actualizado a ${newStatus === 'active' ? 'Activo' : 'Inactivo'}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'No se pudo actualizar el estado del usuario.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const metrics = useMemo(() => {
    const totalInscritos = profiles.length;
    let nutricionistas = 0;
    let usuariosActivos = 0;
    let lossCount = 0;
    let gainCount = 0;
    let maintCount = 0;
    let recompositionCount = 0;
    let totalCaloriesAllocated = 0;

    profiles.forEach((p) => {
      if (p.user.status === 'active') usuariosActivos++;
      if (p.user.role === 'nutritionist') nutricionistas++;

      switch (p.goal) {
        case 'fat_loss':
          lossCount++;
          break;
        case 'muscle_gain':
          gainCount++;
          break;
        case 'maintenance':
          maintCount++;
          break;
        case 'recomposition':
          recompositionCount++;
          break;
      }

      totalCaloriesAllocated += p.calories_goal ?? 0;
    });

    const promedioCalorias =
      totalInscritos > 0 ? Math.round(totalCaloriesAllocated / totalInscritos) : 0;
    const recientes = [...profiles].reverse().slice(0, 5);

    return {
      totalInscritos,
      nutricionistas,
      usuariosActivos,
      lossCount,
      gainCount,
      maintCount,
      recompositionCount,
      promedioCalorias,
      recientes,
    };
  }, [profiles]);

  return (
    <AdminLayout pageTitle="Resumen Ejecutivo">
      {loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200/80 animate-pulse" />
            ))}
          </div>
          <div className="h-80 bg-white rounded-2xl border border-slate-200/80 animate-pulse" />
        </div>
      )}

      {error && (
        <div className="text-center py-8 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Comunidad Total
                </span>
                <span className="text-3xl font-bold text-slate-900 tabular-nums">
                  {metrics.totalInscritos}
                </span>
              </div>
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Usuarios Activos
                </span>
                <span className="text-3xl font-bold text-emerald-700 tabular-nums">
                  {metrics.usuariosActivos}
                </span>
              </div>
              <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
                <Activity className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Especialistas / Catálogo
                </span>
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {metrics.nutricionistas}{' '}
                  <span className="text-xs font-medium text-slate-400">esp.</span> · {foodsCount}{' '}
                  <span className="text-xs font-medium text-slate-400">alim.</span>
                </span>
              </div>
              <div className="bg-teal-50 text-teal-700 p-3 rounded-xl">
                <Database className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Promedio Energético
                </span>
                <span className="text-2xl font-bold text-amber-600 tabular-nums">
                  {metrics.promedioCalorias}{' '}
                  <span className="text-xs font-medium text-slate-400">kcal/día</span>
                </span>
              </div>
              <div className="bg-amber-50 text-amber-600 p-3 rounded-xl">
                <Flame className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Distribución de Metas y Últimos Ingresos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Distribución de Objetivos Nutricionales
                </h3>
                <span className="text-xs text-slate-500 tabular-nums">
                  {metrics.totalInscritos} perfiles
                </span>
              </div>

              <div className="space-y-4 tabular-nums">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                    <span>Pérdida de Grasa (Déficit)</span>
                    <span>{metrics.lossCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${metrics.totalInscritos > 0 ? (metrics.lossCount / metrics.totalInscritos) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                    <span>Recomposición Corporal</span>
                    <span>{metrics.recompositionCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-teal-600 h-2.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${metrics.totalInscritos > 0 ? (metrics.recompositionCount / metrics.totalInscritos) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                    <span>Ganancia Muscular (Superávit)</span>
                    <span>{metrics.gainCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${metrics.totalInscritos > 0 ? (metrics.gainCount / metrics.totalInscritos) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                    <span>Mantenimiento Normocalórico</span>
                    <span>{metrics.maintCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-amber-500 h-2.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${metrics.totalInscritos > 0 ? (metrics.maintCount / metrics.totalInscritos) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Link
                  to="/admin/users"
                  className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors text-xs font-semibold text-slate-700"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    Usuarios y Roles
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
                <Link
                  to="/admin/foods"
                  className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors text-xs font-semibold text-slate-700"
                >
                  <span className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600" />
                    Base de Alimentos
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
                <Link
                  to="/admin/meals"
                  className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors text-xs font-semibold text-slate-700"
                >
                  <span className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-amber-600" />
                    Auditoría Nutricional
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              </div>
            </div>

            {/* Últimos Ingresos */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                  Últimos Registros
                </h3>

                <div className="space-y-3.5">
                  {metrics.recientes.length === 0 ? (
                    <div className="text-xs text-slate-400 text-center py-8">
                      No hay registros recientes
                    </div>
                  ) : (
                    metrics.recientes.map((profile) => (
                      <div
                        key={profile.id}
                        className="flex items-center justify-between text-sm border-b border-slate-100 pb-3 last:border-0 last:pb-0 gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {profile.user.avatar_url ? (
                            <img
                              src={profile.user.avatar_url}
                              alt={profile.user.username}
                              className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 bg-emerald-50 text-emerald-700 font-bold rounded-xl flex items-center justify-center text-xs uppercase shrink-0 border border-emerald-200/70">
                              {profile.user.username.slice(0, 2)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">
                              @{profile.user.username}
                            </div>
                            <div className="text-xs text-slate-500 capitalize tabular-nums truncate">
                              {profile.goal.replace('_', ' ')} · {profile.calories_goal} kcal
                            </div>
                          </div>
                        </div>

                        <select
                          value={profile.user.status}
                          disabled={updatingId === profile.user.id}
                          onChange={(e) =>
                            handleStatusChange(
                              profile.user.id,
                              e.target.value as 'active' | 'inactive'
                            )
                          }
                          className={`text-xs font-semibold rounded-xl px-2.5 py-1.5 border cursor-pointer outline-none transition-colors ${
                            profile.user.status === 'active'
                              ? 'text-emerald-700 border-emerald-200 bg-emerald-50'
                              : 'text-slate-600 border-slate-200 bg-slate-50'
                          }`}
                        >
                          <option value="active">Activo</option>
                          <option value="inactive">Inactivo</option>
                        </select>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};