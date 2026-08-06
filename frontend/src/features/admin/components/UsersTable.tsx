import React from 'react';
import type { AdminUserRow } from '../../../types/profile';

interface UsersTableProps {
  users: AdminUserRow[];
  onToggleStatus: (userId: number, currentStatus: 'active' | 'inactive') => void;
  onViewDetail: (userId: number) => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({ users, onToggleStatus, onViewDetail }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
              <th className="px-6 py-4">Usuario</th>
              <th className="px-6 py-4">Rol</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                {/* Nombre y Email real de la tabla users */}
                <td className="px-6 py-4">
                  <div className="font-semibold text-slate-900">{user.username}</div>
                  <div className="text-xs text-slate-500">{user.email}</div>
                </td>
                
                {/* Rol real */}
                <td className="px-6 py-4">
                  <span className="capitalize text-xs font-medium px-2 py-1 rounded bg-slate-100 text-slate-700">
                    {user.role}
                  </span>
                </td>

                {/* Estado Visual basado en la propiedad status */}
                <td className="px-6 py-4">
                  {user.status === 'active' ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Activo
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                      Inactivo
                    </span>
                  )}
                </td>

                {/* Botones de Acción */}
                <td className="px-6 py-4 text-right space-x-2">
                  <button 
                    onClick={() => onViewDetail(user.id)}
                    className="text-indigo-600 hover:text-indigo-900 font-medium text-xs px-2 py-1 rounded hover:bg-indigo-50 transition-colors"
                  >
                    Ver Ficha
                  </button>

                  <button 
                    onClick={() => onToggleStatus(user.id, user.status)}
                    className={`font-medium text-xs px-2 py-1 rounded transition-colors ${
                      user.status === 'active' 
                        ? 'text-red-600 hover:text-red-900 hover:bg-red-50' 
                        : 'text-emerald-600 hover:text-emerald-900 hover:bg-emerald-50'
                    }`}
                  >
                    {user.status === 'active' ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};