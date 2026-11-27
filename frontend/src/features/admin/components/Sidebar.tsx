import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Database,
  Utensils,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import Logo from '../../../assets/Logo1.png';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const MENU_ITEMS = [
  { name: 'Resumen General', path: '/admin', icon: <LayoutDashboard className="w-[18px] h-[18px] shrink-0" /> },
  { name: 'Usuarios y Roles', path: '/admin/users', icon: <Users className="w-[18px] h-[18px] shrink-0" /> },
  { name: 'Base de Alimentos', path: '/admin/foods', icon: <Database className="w-[18px] h-[18px] shrink-0" /> },
  { name: 'Auditoría Nutricional', path: '/admin/meals', icon: <Utensils className="w-[18px] h-[18px] shrink-0" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const displayName = user?.username || 'Administrador';
  const initials = displayName.slice(0, 2).toUpperCase();

  const renderContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
        {/* Brand + Collapse */}
        <div className="h-16 px-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
          <Link
            to="/admin"
            onClick={isMobile ? onCloseMobile : undefined}
            className={`flex items-center gap-2.5 min-w-0 ${isCollapsed ? 'mx-auto' : ''}`}
          >
            <img src={Logo} alt="Kawsay" className="h-7 w-7 object-contain shrink-0" />
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="text-base font-bold tracking-tight text-slate-900 block leading-tight truncate">
                  Kawsay
                </span>
                <span className="text-[11px] font-medium text-emerald-700 block truncate">
                  Consola Admin
                </span>
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !isCollapsed &&
            onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Contraer menú"
                aria-label="Contraer menú lateral"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {isCollapsed && onToggleCollapse && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Expandir menú"
              aria-label="Expandir menú lateral"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Administración
              </p>
            )}
            {MENU_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                onClick={isMobile ? onCloseMobile : undefined}
                title={isCollapsed ? item.name : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                  }`
                }
              >
                {item.icon}
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            ))}
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-100">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Navegación
              </p>
            )}
            <Link
              to="/dashboard"
              onClick={isMobile ? onCloseMobile : undefined}
              title={isCollapsed ? 'Vista Personal' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 transition-colors whitespace-nowrap ${
                isCollapsed ? 'justify-center' : ''
              }`}
            >
              <ArrowLeft className="w-[18px] h-[18px] shrink-0" />
              {!isCollapsed && <span>Vista Personal</span>}
            </Link>
          </div>
        </div>

        {/* Bottom User Profile */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/60 space-y-2">
          <div className={`flex items-center gap-3 p-2 rounded-xl ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center font-bold text-xs text-white shrink-0">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={displayName}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                initials
              )}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">{displayName}</p>
                <p className="text-xs text-slate-500 truncate">Administrador</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={logout}
            title={isCollapsed ? 'Cerrar sesión' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Cerrar sesión</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block sticky top-0 h-screen transition-[width] duration-200 shrink-0 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{renderContent(true)}</div>
        </div>
      )}
    </>
  );
};