import React from 'react';
// 1. Importamos NavLink en lugar de usar botones planos
import { NavLink } from 'react-router-dom';

interface SidebarProps {
    // Ya podemos usar currentPath o dejar que NavLink lo maneje internamente
    currentPath?: string; 
}

export const Sidebar: React.FC<SidebarProps> = () => {
    const menuItems = [
        { name: 'Inicio / Dashboard', path: '/admin', icon: '📊' },
        { name: 'Control de Usuarios', path: '/admin/users', icon: '👥' },
        { name: 'Gestión de Comidas', path: '/admin/meals', icon: '🍲' },
        { name: 'Tareas Asignadas', path: '/admin/tasks', icon: '📋' },
        { name: 'Reportes y Descargas', path: '/admin/reports', icon: '📈' },
        { name: 'Configuración', path: '/admin/settings', icon: '⚙️' },
    ];

    return (
        <aside className="w-64 bg-slate-900 text-slate-100 min-h-screen flex flex-col shadow-xl">
            {/* Logo o Título del Panel */}
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                <span className="text-2xl">🛡️</span>
                <div>
                    <h1 className="font-bold text-lg leading-tight">Panel Admin</h1>
                    <p className="text-xs text-slate-400">Gestión Interna</p>
                </div>
            </div>

            {/* Enlaces de Navegación */}
            <nav className="flex-1 p-4 space-y-1">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        // end asegura que el Dashboard ('/admin') no se quede activo siempre
                        end={item.path === '/admin'} 
                        // isActive nos lo da React Router para cambiar estilos dinámicamente
                        className={({ isActive }) => 
                            `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors text-left ${
                                isActive 
                                    ? 'bg-indigo-600 text-white font-semibold' 
                                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <span className="text-lg">{item.icon}</span>
                        {item.name}
                    </NavLink>
                ))}
            </nav>

            {/* Info del Administrador en el pie */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/50">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center font-bold text-sm">
                        AD
                    </div>
                    <div>
                        <p className="text-sm font-medium text-white">Administrador</p>
                        <p className="text-xs text-slate-400">Sesión Activa</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};