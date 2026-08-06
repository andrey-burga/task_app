import React, { useState, useEffect, useMemo } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import type { UserProfileResponse } from '../../../types/profile';
import { adminService } from '../services/adminService';

export const AdminDashboard: React.FC = () => {
  const [profiles, setProfiles] = useState<UserProfileResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null); // Estado para feedback de carga individual

  // Función para cargar los datos del backend
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllProfiles();
      setProfiles(data);
    } catch (err) {
      setError('Error al compilar las métricas del Dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  /**
   * 🔄 Maneja el cambio de estado de un usuario (Active / Inactive)
   */
  // Cambiamos `newStatus: string` por los literales exactos que espera tu tipo
  const handleStatusChange = async (userId: number, newStatus: "active" | "inactive") => {
    try {
      setUpdatingId(userId);
      await adminService.updateUserStatus(userId, newStatus);

      setProfiles((prevProfiles) =>
        prevProfiles.map((p) =>
          p.user.id === userId
            ? { ...p, user: { ...p.user, status: newStatus } }
            : p
        )
      );
    } catch (err) {
      alert('No se pudo actualizar el estado del usuario.');
    } finally {
      setUpdatingId(null);
    }
  };

  // 🧮 MEMOIZACIÓN DE MÉTRICAS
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
      if (p.user.status === "active") {
        usuariosActivos++;
      }

      if (p.user.role === "nutritionist") {
        nutricionistas++;
      }

      switch (p.goal) {
        case "fat_loss":
          lossCount++;
          break;
        case "muscle_gain":
          gainCount++;
          break;
        case "maintenance":
          maintCount++;
          break;
        case "recomposition":
          recompositionCount++;
          break;
      }

      totalCaloriesAllocated += p.calories_goal ?? 0;
    });

    const promedioCalorias = totalInscritos > 0 ? Math.round(totalCaloriesAllocated / totalInscritos) : 0;
    const recientes = [...profiles].reverse().slice(0, 3);

    return {
      totalInscritos,
      nutricionistas,
      usuariosActivos,
      lossCount,
      gainCount,
      maintCount,
      recompositionCount,
      promedioCalorias,
      recientes
    };
  }, [profiles]);

  return (
    <AdminLayout pageTitle="Panel de Control Ejecutivo">

      {/* Mensajes de estado */}
      {loading && (
        <div className="text-center py-16 bg-white rounded-xl border animate-pulse text-slate-500 font-medium shadow-sm">
          🔄 Procesando analíticas e índices metabólicos desde el servidor...
        </div>
      )}

      {error && (
        <div className="text-center py-8 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-medium">
          ⚠️ {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">

          {/* 📊 SECCIÓN 1: Fichas de Rendimiento (Métricas Macro) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Comunidad Total</span>
                <span className="text-3xl font-black text-slate-800">{metrics.totalInscritos}</span>
              </div>
              <div className="text-2xl bg-indigo-50 p-3 rounded-lg">👥</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Usuarios Activos</span>
                <span className="text-3xl font-black text-emerald-600">{metrics.usuariosActivos}</span>
              </div>
              <div className="text-2xl bg-emerald-50 p-3 rounded-lg">🏃‍♂️</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Especialistas</span>
                <span className="text-3xl font-black text-purple-600">{metrics.nutricionistas}</span>
              </div>
              <div className="text-2xl bg-purple-50 p-3 rounded-lg">🥗</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Promedio Energético</span>
                <span className="text-2xl font-black text-amber-600">
                  {metrics.promedioCalorias} <span className="text-xs font-bold text-slate-400">kcal/día</span>
                </span>
              </div>
              <div className="text-2xl bg-amber-50 p-3 rounded-lg">🔥</div>
            </div>
          </div>

          {/* 📈 SECCIÓN 2: Distribución de Metas y Actividad */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Gráfico de Barras Nativo */}
            <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2">🎯 Enfoque de la Comunidad</h3>

              <div className="space-y-4 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>📉 Pérdida de Grasa (Déficit)</span>
                    <span>{metrics.lossCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${metrics.totalInscritos > 0 ? (metrics.lossCount / metrics.totalInscritos) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>🔄 Recomposición Corporal</span>
                    <span>{metrics.recompositionCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-sky-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${metrics.totalInscritos > 0 ? (metrics.recompositionCount / metrics.totalInscritos) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>💪 Ganancia de Masa (Superávit)</span>
                    <span>{metrics.gainCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${metrics.totalInscritos > 0 ? (metrics.gainCount / metrics.totalInscritos) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>⚖️ Mantenimiento Normocalórico</span>
                    <span>{metrics.maintCount} usuarios</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-amber-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${metrics.totalInscritos > 0 ? (metrics.maintCount / metrics.totalInscritos) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Panel Lateral: Incorporaciones Recientes e Interacción */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 mb-4">✨ Últimos Ingresos</h3>

                <div className="space-y-4">
                  {metrics.recientes.length === 0 ? (
                    <div className="text-xs text-slate-400 text-center py-4">No hay registros recientes</div>
                  ) : (
                    metrics.recientes.map((profile) => (
                      <div key={profile.id} className="flex items-center justify-between text-sm border-b border-slate-50 pb-2 last:border-0">
                        <div className="flex items-center gap-3">
                          {profile.user.avatar_url ? (
                            <img src={profile.user.avatar_url} alt="avatar" className="w-8 h-8 rounded-full object-cover border" />
                          ) : (
                            <div className="w-8 h-8 bg-slate-100 text-slate-600 font-bold rounded-full flex items-center justify-center text-xs uppercase">
                              {profile.user.username.slice(0, 2)}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-800">@{profile.user.username}</div>
                            <div className="text-xs text-slate-400 capitalize">
                              {profile.goal.replace('_', ' ')} • {profile.calories_goal} kcal
                            </div>
                          </div>
                        </div>

                        {/* Selector Dinámico de Estado */}
                        <div>
                          <select
                            value={profile.user.status}
                            disabled={updatingId === profile.user.id}
                            onChange={(e) => handleStatusChange(profile.user.id, e.target.value as "active" | "inactive")} className={`text-xs font-bold rounded-md px-2 py-1 bg-slate-50 border cursor-pointer outline-none focus:ring-2 focus:ring-indigo-400 transition-all ${profile.user.status === 'active'
                              ? 'text-emerald-700 border-emerald-200 bg-emerald-50'
                              : 'text-slate-500 border-slate-200'
                              }`}
                          >
                            <option value="active">🟢 Activo</option>
                            <option value="inactive">🔴 Inactivo</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 border-t mt-4 text-center">
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                  🔒 Base de Datos Verificada
                </span>
              </div>
            </div>

          </div>

        </div>
      )}
    </AdminLayout>
  );
};