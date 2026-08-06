import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import type { UserProfileResponse } from '../../../types/profile';
import { adminService } from '../services/adminService';
import { UserDetailPage } from './UserDetailPage'; 

export const UsersPage: React.FC = () => {
  const [profiles, setProfiles] = useState<UserProfileResponse[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // ⏳ Estado para rastrear qué usuario se está editando en la API
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  // 🧭 ESTADOS DE ENLACE / NAVEGACIÓN DINÁMICA
  const [viewUserId, setViewUserId] = useState<number | null>(null);

  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        setLoading(true);
        const data = await adminService.getAllProfiles();
        const dataWithStatus = data.map(p => ({ ...p, status: p.user.status || 'active' }));
        setProfiles(dataWithStatus);
        setError(null);
      } catch (err) {
        setError('Error al sincronizar con el servidor.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, []);

  const totalUsers = profiles.length;
  const activeUsers = profiles.filter(p => p.user.status !== 'inactive').length;
  const totalNutritionists = profiles.filter(p => p.user.role === 'nutritionist').length;

  /**
   * 🔌 CONEXIÓN CON EL BACKEND: Cambia el estado de un usuario mediante el Switch
   */
  const handleToggleStatus = async (userId: number, currentStatus: string = 'active') => {
    const nextStatus: "active" | "inactive" = currentStatus === 'active' ? 'inactive' : 'active';
    
    try {
      setUpdatingUserId(userId); 
      
      // Petición PATCH a FastAPI
      await adminService.updateUserStatus(userId, nextStatus);
      
      // Actualización reactiva del estado local
      setProfiles(prev => 
        prev.map(p => 
          p.user.id === userId 
            ? { ...p, user: { ...p.user, status: nextStatus }, status: nextStatus } 
            : p
        )
      );
    } catch (err) {
      alert('Error en el servidor al intentar cambiar el estado del usuario.');
    } finally {
      setUpdatingUserId(null); 
    }
  };

  const filteredProfiles = profiles.filter(p => {
    const matchesSearch = p.user.username.toLowerCase().includes(search.toLowerCase()) ||
      p.user.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = selectedRole === 'all' || p.user.role === selectedRole;
    const matchesStatus = selectedStatus === 'all' || p.user.status === selectedStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // 🗺️ VISTA ACTIVA: Ficha individual si hay un ID seleccionado
  if (viewUserId !== null) {
    const selectedProfile = profiles.find(p => p.user_id === viewUserId);

    return (
      <UserDetailPage
        profileData={selectedProfile}
        onBack={() => setViewUserId(null)} 
      />
    );
  }

  return (
    <AdminLayout pageTitle="Control de Usuarios e Inscritos">

      {/* Mini-Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-400 block uppercase">Total Registrados</span>
          <span className="text-2xl font-black text-slate-800">{loading ? '...' : totalUsers}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-emerald-500">
          <span className="text-xs font-bold text-slate-400 block uppercase">Usuarios Activos</span>
          <span className="text-2xl font-black text-emerald-600">{loading ? '...' : activeUsers}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-purple-500">
          <span className="text-xs font-bold text-slate-400 block uppercase">Cuerpo de Nutricionistas</span>
          <span className="text-2xl font-black text-purple-600">{loading ? '...' : totalNutritionists}</span>
        </div>
      </div>

      {/* Panel de Filtros */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">🔍</span>
            <input
              type="text"
              placeholder="Buscar por @username o correo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-3 w-full md:w-auto justify-end">
            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none font-medium text-slate-700">
              <option value="all">Todos los Roles</option>
              <option value="client">Clientes</option>
              <option value="nutritionist">Nutricionistas</option>
            </select>

            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none font-medium text-slate-700">
              <option value="all">Todos los Estados</option>
              <option value="active">Solo Activos</option>
              <option value="inactive">Solo Apagados</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <div className="text-center py-12 bg-white rounded-xl border text-slate-400 animate-pulse">🔄 Cargando desde FastAPI...</div>}
      {error && <div className="text-center py-8 bg-rose-50 border rounded-xl text-rose-700 font-medium">⚠️ {error}</div>}

      {/* Tabla Principal */}
      {!loading && !error && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="px-6 py-4">Información del Usuario</th>
                  <th className="px-6 py-4">Rol asignado</th>
                  <th className="px-6 py-4">Objetivo actual</th>
                  <th className="px-6 py-4">Presupuesto Kcal</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-right">Acciones de Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredProfiles.length > 0 ? (
                  filteredProfiles.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        {p.user.avatar_url ? (
                          <img src={p.user.avatar_url} alt={p.user.username} className="w-10 h-10 rounded-full object-cover border border-slate-200 bg-slate-100" />
                        ) : (
                          <div className="w-10 h-10 bg-indigo-50 text-indigo-700 font-black rounded-full flex items-center justify-center uppercase text-sm">{p.user.username.slice(0, 2)}</div>
                        )}
                        <div>
                          <div className="font-bold text-slate-900">@{p.user.username}</div>
                          <div className="text-xs text-slate-500">{p.user.email}</div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded border capitalize ${p.user.role === 'nutritionist' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>{p.user.role}</span>
                      </td>

                      <td className="px-6 py-4 font-medium text-slate-600 capitalize">{p.goal.replace('_', ' ')}</td>
                      <td className="px-6 py-4 font-bold text-amber-600">{p.calories_goal} kcal</td>

                      {/* Columna de Estado con el nuevo Switch Interactivo */}
                      <td className="px-6 py-4">
                        <label className="relative inline-flex items-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={p.user.status !== 'inactive'}
                            disabled={updatingUserId === p.user.id}
                            onChange={() => handleToggleStatus(p.user.id, p.user.status)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer 
                            peer-checked:after:translate-x-full peer-checked:after:border-white 
                            after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                            after:bg-white after:border-slate-300 after:border after:rounded-full 
                            after:h-4 after:w-4 after:transition-all
                            peer-checked:bg-emerald-500 disabled:opacity-40">
                          </div>
                          <span className="ml-2 text-xs font-bold text-slate-600 w-14 text-left">
                            {updatingUserId === p.user.id ? '⏳' : p.user.status !== 'inactive' ? 'Activo' : 'Inactivo'}
                          </span>
                        </label>
                      </td>

                      <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          onClick={() => setViewUserId(p.user_id)}
                          disabled={updatingUserId === p.user.id}
                          className="text-indigo-600 hover:text-indigo-900 font-bold text-xs bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-40"
                        >
                          Ver Ficha
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={6} className="text-center py-12 text-slate-400 font-medium">🔎 Sin resultados.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};