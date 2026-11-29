import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Search, Users, Activity, Stethoscope } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import type { UserPlan, UserPlanStatus, UserProfileResponse } from '../../../types/profile';
import { adminService, type UserRoleOption } from '../services/adminService';
import { getApiErrorMessage } from '../../../api/client';
import { UserDetailPage } from './UserDetailPage';

export const UsersPage: React.FC = () => {
  const [profiles, setProfiles] = useState<UserProfileResponse[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [viewUserId, setViewUserId] = useState<number | null>(null);

  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPlan, setSelectedPlan] = useState<string>('all');

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        setLoading(true);
        const data = await adminService.getAllProfiles();
        const dataWithStatus = data.map((p) => ({ ...p, status: p.user.status || 'active' }));
        setProfiles(dataWithStatus);
        setError(null);
      } catch {
        setError('Error al sincronizar con el servidor.');
      } finally {
        setLoading(false);
      }
    };
    void fetchProfiles();
  }, []);

  const totalUsers = profiles.length;
  const activeUsers = profiles.filter((p) => p.user.status !== 'inactive').length;
  const totalNutritionists = profiles.filter((p) => p.user.role === 'nutritionist').length;

  const handleToggleStatus = async (userId: number, currentStatus: string = 'active') => {
    const nextStatus: 'active' | 'inactive' = currentStatus === 'active' ? 'inactive' : 'active';

    try {
      setUpdatingUserId(userId);
      await adminService.updateUserStatus(userId, nextStatus);

      setProfiles((prev) =>
        prev.map((p) =>
          p.user.id === userId
            ? { ...p, user: { ...p.user, status: nextStatus }, status: nextStatus }
            : p
        )
      );
      toast.success(`Estado actualizado a ${nextStatus === 'active' ? 'Activo' : 'Inactivo'}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Error en el servidor al cambiar el estado del usuario.'));
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleRoleChange = async (userId: number, nextRole: UserRoleOption) => {
    try {
      setUpdatingUserId(userId);
      await adminService.updateUserRole(userId, nextRole);

      setProfiles((prev) =>
        prev.map((p) =>
          p.user.id === userId ? { ...p, user: { ...p.user, role: nextRole } } : p
        )
      );
      toast.success(`Rol actualizado a ${nextRole}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'No se pudo actualizar el rol del usuario.'));
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handlePlanChange = async (
    userId: number,
    patch: { plan?: UserPlan; plan_status?: UserPlanStatus }
  ) => {
    try {
      setUpdatingUserId(userId);
      const res = await adminService.updateUserSubscription(userId, patch);
      setProfiles((prev) =>
        prev.map((p) =>
          p.user.id === userId
            ? {
                ...p,
                user: {
                  ...p.user,
                  plan: res.user.plan ?? p.user.plan,
                  plan_status: res.user.plan_status ?? p.user.plan_status,
                  plan_expires_at: res.user.plan_expires_at ?? p.user.plan_expires_at,
                },
              }
            : p
        )
      );
      toast.success('Suscripción actualizada correctamente.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'No se pudo actualizar la suscripción del usuario.'));
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredProfiles = profiles.filter((p) => {
    const matchesSearch =
      p.user.username.toLowerCase().includes(search.toLowerCase()) ||
      p.user.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = selectedRole === 'all' || p.user.role === selectedRole;
    const matchesStatus = selectedStatus === 'all' || p.user.status === selectedStatus;
    const userPlan = p.user.plan || 'free';
    const matchesPlan = selectedPlan === 'all' || userPlan === selectedPlan;
    return matchesSearch && matchesRole && matchesStatus && matchesPlan;
  });

  if (viewUserId !== null) {
    const selectedProfile = profiles.find((p) => p.user_id === viewUserId);
    return <UserDetailPage profileData={selectedProfile} onBack={() => setViewUserId(null)} />;
  }

  return (
    <AdminLayout pageTitle="Usuarios y Roles">
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                Total Registrados
              </span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {loading ? '...' : totalUsers}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                Usuarios Activos
              </span>
              <span className="text-2xl font-bold text-emerald-700 tabular-nums">
                {loading ? '...' : activeUsers}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
              <Activity className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                Especialistas Nutrición
              </span>
              <span className="text-2xl font-bold text-teal-700 tabular-nums">
                {loading ? '...' : totalNutritionists}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-teal-50 text-teal-700">
              <Stethoscope className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Toolbar de Búsqueda y Filtros */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por @usuario o correo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-2.5 justify-end">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium text-slate-700 focus:border-emerald-500"
            >
              <option value="all">Todos los Roles</option>
              <option value="client">Clientes</option>
              <option value="nutritionist">Nutricionistas</option>
              <option value="admin">Administradores</option>
            </select>

            <select
              value={selectedPlan}
              onChange={(e) => setSelectedPlan(e.target.value)}
              className="px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium text-slate-700 focus:border-emerald-500"
            >
              <option value="all">Todos los Planes</option>
              <option value="free">Esencial (Free)</option>
              <option value="pro">Kawsay Pro</option>
              <option value="clinical">Kawsay Clínico</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium text-slate-700 focus:border-emerald-500"
            >
              <option value="all">Todos los Estados</option>
              <option value="active">Solo Activos</option>
              <option value="inactive">Solo Inactivos</option>
            </select>
          </div>
        </div>

        {loading && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/80 text-slate-500 text-sm">
            Cargando usuarios del sistema...
          </div>
        )}
        {error && (
          <div className="text-center py-8 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm font-medium">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Usuario</th>
                    <th className="px-6 py-4">Rol asignado</th>
                    <th className="px-6 py-4">Suscripción</th>
                    <th className="px-6 py-4">Meta Calórica</th>
                    <th className="px-6 py-4">Estado</th>
                    <th className="px-6 py-4 text-right">Ficha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredProfiles.length > 0 ? (
                    filteredProfiles.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {p.user.avatar_url ? (
                              <img
                                src={p.user.avatar_url}
                                alt={p.user.username}
                                className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-emerald-50 text-emerald-700 font-bold rounded-xl flex items-center justify-center uppercase text-xs border border-emerald-200/70 shrink-0">
                                {p.user.username.slice(0, 2)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                @{p.user.username}
                              </div>
                              <div className="text-xs text-slate-500 truncate">{p.user.email}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <select
                            value={p.user.role}
                            disabled={updatingUserId === p.user.id}
                            onChange={(e) =>
                              handleRoleChange(p.user.id, e.target.value as UserRoleOption)
                            }
                            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 outline-none focus:border-emerald-500 cursor-pointer disabled:opacity-50"
                          >
                            <option value="client">Cliente</option>
                            <option value="nutritionist">Nutricionista</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Plan de ${p.user.username}`}
                              value={p.user.plan || 'free'}
                              disabled={updatingUserId === p.user.id}
                              onChange={(e) =>
                                handlePlanChange(p.user.id, { plan: e.target.value as UserPlan })
                              }
                              className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 outline-none focus:border-emerald-500 cursor-pointer disabled:opacity-50"
                            >
                              <option value="free">Esencial</option>
                              <option value="pro">Pro</option>
                              <option value="clinical">Clínico</option>
                            </select>

                            <select
                              aria-label={`Estado del plan de ${p.user.username}`}
                              value={p.user.plan_status || 'active'}
                              disabled={updatingUserId === p.user.id}
                              onChange={(e) =>
                                handlePlanChange(p.user.id, {
                                  plan_status: e.target.value as UserPlanStatus,
                                })
                              }
                              className="text-xs font-medium px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 outline-none focus:border-emerald-500 cursor-pointer disabled:opacity-50"
                            >
                              <option value="active">Activo</option>
                              <option value="trialing">Prueba</option>
                              <option value="expired">Expirado</option>
                            </select>
                          </div>
                        </td>

                        <td className="px-6 py-4 font-semibold text-slate-900 tabular-nums">
                          {p.calories_goal} kcal
                        </td>

                        <td className="px-6 py-4">
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={p.user.status !== 'inactive'}
                              disabled={updatingUserId === p.user.id}
                              onChange={() => handleToggleStatus(p.user.id, p.user.status)}
                              className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
                            <span className="ml-2.5 text-xs font-semibold text-slate-600 w-16 text-left">
                              {updatingUserId === p.user.id
                                ? '...'
                                : p.user.status !== 'inactive'
                                  ? 'Activo'
                                  : 'Inactivo'}
                            </span>
                          </label>
                        </td>

                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setViewUserId(p.user_id)}
                            disabled={updatingUserId === p.user.id}
                            className="text-emerald-700 hover:text-emerald-800 font-semibold text-xs bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 px-3.5 py-1.5 rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
                          >
                            Ver Ficha
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400 font-medium">
                        Sin resultados para los filtros seleccionados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};