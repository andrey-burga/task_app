import React, { useMemo, useState } from "react";
import { Outlet, NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  Utensils,
  Activity,
  Wallet,
  Stethoscope,
  Shield,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  Plus,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { getEffectiveUserPlan, useAuth } from "../context/AuthContext";
import { useUpgradeModal } from "../features/billing/UpgradeModalContext";
import { PLAN_LABELS } from "../features/billing/plansData";
import Logo from "../assets/Logo1.png";

interface NavItem {
  name: string;
  shortName: string;
  href: string;
  icon: React.ReactNode;
}

const ROUTE_META: Array<{
  prefix: string;
  title: string;
  subtitle: string;
  cta?: { label: string; to: string };
}> = [
  {
    prefix: "/dashboard",
    title: "Centro de Control",
    subtitle: "Resumen diario de productividad, nutrición ISAK y finanzas",
    cta: { label: "Nueva tarea", to: "/tasks" },
  },
  {
    prefix: "/tasks",
    title: "Tareas y Enfoque",
    subtitle: "Prioridades operativas, sesiones Pomodoro y consistencia",
    cta: { label: "Registrar comida", to: "/nutrition" },
  },
  {
    prefix: "/nutrition",
    title: "Nutrición Diaria",
    subtitle: "Control calórico, macronutrientes y Copiloto IA",
    cta: { label: "Ver mi ISAK", to: "/body-composition" },
  },
  {
    prefix: "/body-composition",
    title: "Composición Corporal ISAK",
    subtitle: "Somatocarta Heath-Carter, recomposición y reportes PDF",
    cta: { label: "Registrar comida", to: "/nutrition" },
  },
  {
    prefix: "/finance",
    title: "Finanzas Personales",
    subtitle: "Cuentas, flujo mensual y proyección de cuotas",
    cta: { label: "Ir al resumen", to: "/dashboard" },
  },
  {
    prefix: "/profile-setup",
    title: "Configuración Inicial",
    subtitle: "Define tus datos biométricos y objetivos nutricionales",
  },
  {
    prefix: "/profile",
    title: "Mi Perfil y Respaldo",
    subtitle: "Preferencias de cuenta, metas, seguridad y exportación JSON",
    cta: { label: "Volver al resumen", to: "/dashboard" },
  },
];

const ROLE_LABELS: Record<string, string> = {
  client: "Cliente",
  nutritionist: "Nutricionista",
  admin: "Administrador",
};

const MainLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const { logout, user } = useAuth();
  const { openUpgradeModal } = useUpgradeModal();
  const isAuthenticated = !!user;
  const userRole = user?.role || "client";
  const isNutritionist = userRole === "nutritionist" || Boolean(user?.isNutritionist);
  const isAdmin = userRole === "admin";
  const displayName = user?.username || (user?.name as string) || "Mi Cuenta";
  const initials = displayName.substring(0, 2).toUpperCase();
  const roleLabel = ROLE_LABELS[userRole] || "Cliente";
  const effectivePlan = getEffectiveUserPlan(user);
  const planLabel = PLAN_LABELS[effectivePlan];
  const isTrialing = user?.plan_status === "trialing" && effectivePlan !== "free";

  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setMobileDrawerOpen(false);
  }

  const formattedToday = useMemo(() => {
    const formatted = new Intl.DateTimeFormat("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "short",
    }).format(new Date());
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }, []);

  const currentMeta = useMemo(() => {
    const matched = ROUTE_META.find((item) => location.pathname.startsWith(item.prefix));
    return (
      matched ?? {
        title: "Kawsay",
        subtitle: "Sistema operativo personal y clínico",
        cta: { label: "Resumen", to: "/dashboard" },
      }
    );
  }, [location.pathname]);

  const primaryNav: NavItem[] = useMemo(
    () => [
      {
        name: "Resumen",
        shortName: "Inicio",
        href: "/dashboard",
        icon: <LayoutDashboard className="w-[18px] h-[18px] shrink-0" />,
      },
      {
        name: "Tareas y Enfoque",
        shortName: "Tareas",
        href: "/tasks",
        icon: <CheckSquare className="w-[18px] h-[18px] shrink-0" />,
      },
      {
        name: "Nutrición",
        shortName: "Nutrición",
        href: "/nutrition",
        icon: <Utensils className="w-[18px] h-[18px] shrink-0" />,
      },
      {
        name: "Mi Cuerpo ISAK",
        shortName: "ISAK",
        href: "/body-composition",
        icon: <Activity className="w-[18px] h-[18px] shrink-0" />,
      },
      {
        name: "Finanzas",
        shortName: "Finanzas",
        href: "/finance",
        icon: <Wallet className="w-[18px] h-[18px] shrink-0" />,
      },
    ],
    []
  );

  // PUBLIC LAYOUT (Landing Page, Login, Register)
  if (!isAuthenticated) {
    const isLanding = location.pathname === "/";

    return (
      <div className="min-h-screen flex flex-col bg-slate-50/70 text-slate-900">
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Wordmark */}
            <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
              <img src={Logo} alt="Kawsay" className="h-7 w-auto object-contain" />
              <span className="text-lg font-bold tracking-tight text-slate-900">Kawsay</span>
            </Link>

            {/* Zone 2: Concise Nav Links */}
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
              {isLanding ? (
                <>
                  <a href="#ecosistema" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                    Ecosistema
                  </a>
                  <a href="#perfiles" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                    Perfiles
                  </a>
                  <a href="#simulador" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                    Simulador
                  </a>
                  <a href="#precios" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                    Precios
                  </a>
                  <a href="#preguntas" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                    Preguntas
                  </a>
                </>
              ) : (
                <>
                  <Link to="/" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                    Inicio
                  </Link>
                  <Link to="/login" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                    Demo en vivo
                  </Link>
                </>
              )}
            </nav>

            {/* Zone 3: Actions */}
            <div className="hidden md:flex items-center gap-3 shrink-0">
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Ingresar
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
              >
                Comenzar gratis
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileDrawerOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Abrir o cerrar menú"
            >
              {mobileDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {mobileDrawerOpen && (
            <div className="md:hidden border-t border-slate-200/80 bg-white px-4 py-4 space-y-2">
              <Link
                to="/"
                className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Inicio
              </Link>
              {isLanding && (
                <>
                  <a
                    href="#ecosistema"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Ecosistema
                  </a>
                  <a
                    href="#perfiles"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Perfiles
                  </a>
                  <a
                    href="#simulador"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Simulador
                  </a>
                  <a
                    href="#precios"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Precios
                  </a>
                </>
              )}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                <Link
                  to="/login"
                  className="py-2.5 text-center rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Ingresar
                </Link>
                <Link
                  to="/register"
                  className="py-2.5 text-center rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
                >
                  Comenzar gratis
                </Link>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1">
          {isLanding ? (
            <Outlet />
          ) : (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <Outlet />
            </div>
          )}
        </main>

        <footer className="mt-auto border-t border-slate-200/80 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <img src={Logo} alt="Kawsay" className="h-6 w-auto object-contain" />
                <span className="text-base font-bold text-slate-900">Kawsay</span>
              </div>
              <p className="text-xs text-slate-500">
                Bienestar físico, enfoque diario y claridad financiera en un solo lugar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <Link className="hover:text-slate-900 transition-colors whitespace-nowrap" to="/">
                Inicio
              </Link>
              <Link className="hover:text-slate-900 transition-colors whitespace-nowrap" to="/login">
                Demo en vivo
              </Link>
              <Link className="hover:text-slate-900 transition-colors whitespace-nowrap" to="/register">
                Crear cuenta
              </Link>
              <Link className="hover:text-slate-900 transition-colors whitespace-nowrap" to="/terminos">
                Términos y condiciones
              </Link>
              <Link className="hover:text-slate-900 transition-colors whitespace-nowrap" to="/privacidad">
                Privacidad y datos
              </Link>
              <Link className="hover:text-slate-900 transition-colors whitespace-nowrap" to="/cookies">
                Cookies
              </Link>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // AUTHENTICATED APP SHELL (Unified Design System)
  return (
    <div className="min-h-screen flex bg-slate-50/70 text-slate-900">
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-screen bg-white border-r border-slate-200/80 transition-[width] duration-200 shrink-0 ${
          sidebarCollapsed ? "w-[76px]" : "w-64"
        }`}
      >
        {/* Brand + Collapse */}
        <div className="h-16 px-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
          <Link
            to="/dashboard"
            className={`flex items-center gap-2.5 min-w-0 ${sidebarCollapsed ? "mx-auto" : ""}`}
          >
            <img src={Logo} alt="Kawsay" className="h-7 w-7 object-contain shrink-0" />
            {!sidebarCollapsed && (
              <span className="text-lg font-bold tracking-tight text-slate-900 truncate">
                Kawsay
              </span>
            )}
          </Link>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Contraer menú"
              aria-label="Contraer menú lateral"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Expandir menú"
              aria-label="Expandir menú lateral"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-1">
            {!sidebarCollapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Espacio Personal
              </p>
            )}
            {primaryNav.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                title={sidebarCollapsed ? item.name : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    sidebarCollapsed ? "justify-center" : ""
                  } ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent"
                  }`
                }
              >
                {item.icon}
                {!sidebarCollapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            ))}
          </div>

          {(isNutritionist || isAdmin) && (
            <div className="space-y-1 pt-2 border-t border-slate-100">
              {!sidebarCollapsed && (
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Portales de Rol
                </p>
              )}
              {isNutritionist && (
                <button
                  type="button"
                  onClick={() => navigate("/nutritionist/dashboard")}
                  title={sidebarCollapsed ? "Portal Nutricionista" : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-teal-700 bg-teal-50/70 hover:bg-teal-100/70 border border-teal-200/70 transition-colors cursor-pointer whitespace-nowrap ${
                    sidebarCollapsed ? "justify-center" : ""
                  }`}
                >
                  <Stethoscope className="w-[18px] h-[18px] shrink-0" />
                  {!sidebarCollapsed && <span>Portal Nutricionista</span>}
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate("/admin")}
                  title={sidebarCollapsed ? "Administración" : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap ${
                    sidebarCollapsed ? "justify-center" : ""
                  }`}
                >
                  <Shield className="w-[18px] h-[18px] shrink-0" />
                  {!sidebarCollapsed && <span>Administración</span>}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom User Profile & Subscription Badge */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/60 space-y-2">
          {!sidebarCollapsed && (
            <div className="px-2.5 py-2 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
                  {planLabel}{isTrialing ? " · Prueba" : ""}
                </p>
              </div>
              {effectivePlan === "free" ? (
                <button
                  type="button"
                  onClick={() =>
                    openUpgradeModal({
                      requiredPlan: isNutritionist ? "clinical" : "pro",
                      reason: "Activa 7 días gratis o mejora tu plan para desbloquear todas las herramientas.",
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Mejorar</span>
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                  Activo
                </span>
              )}
            </div>
          )}

          <Link
            to="/profile"
            title="Configuración de Perfil"
            className={`flex items-center gap-3 p-2 rounded-xl hover:bg-white border border-transparent hover:border-slate-200/80 transition-colors ${
              sidebarCollapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">{displayName}</p>
                <p className="text-xs text-slate-500 truncate">
                  {roleLabel} · Mi perfil
                </p>
              </div>
            )}
            {!sidebarCollapsed && <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
          </Link>

          <button
            type="button"
            onClick={logout}
            title="Cerrar sesión"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer ${
              sidebarCollapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Abrir navegación"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
                  {currentMeta.title}
                </h2>
                <span className="hidden sm:inline text-xs text-slate-400">·</span>
                <span className="hidden sm:inline text-xs font-medium text-slate-500 whitespace-nowrap">
                  {formattedToday}
                </span>
              </div>
              <p className="hidden md:block text-xs text-slate-500 truncate">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {effectivePlan === "free" ? (
              <button
                type="button"
                onClick={() =>
                  openUpgradeModal({
                    requiredPlan: isNutritionist ? "clinical" : "pro",
                  })
                }
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Mejorar plan</span>
              </button>
            ) : (
              <span className="hidden md:inline-flex items-center px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap">
                {planLabel}{isTrialing ? " (Prueba)" : ""}
              </span>
            )}

            {currentMeta.cta && (
              <Link
                to={currentMeta.cta.to}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{currentMeta.cta.label}</span>
              </Link>
            )}

            <Link
              to="/profile"
              className="lg:hidden w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xs font-bold overflow-hidden"
              title="Mi Perfil"
            >
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </Link>
          </div>
        </header>

        {/* WORKSPACE VIEWPORT */}
        <main className="flex-1 pb-20 lg:pb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* MOBILE SLIDE-OVER DRAWER */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 p-4 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <img src={Logo} alt="Kawsay" className="h-7 w-7 object-contain" />
                <div>
                  <p className="text-base font-bold text-slate-900 leading-none">Kawsay</p>
                  <p className="text-xs text-slate-500 mt-0.5">{roleLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                aria-label="Cerrar menú"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1">
              {primaryNav.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`
                  }
                >
                  {item.icon}
                  <span>{item.name}</span>
                </NavLink>
              ))}

              {(isNutritionist || isAdmin) && (
                <div className="pt-3 mt-3 border-t border-slate-100 space-y-1.5">
                  {isNutritionist && (
                    <button
                      type="button"
                      onClick={() => navigate("/nutritionist/dashboard")}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-teal-50 text-teal-700"
                    >
                      <Stethoscope className="w-4 h-4" />
                      <span>Portal Nutricionista</span>
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => navigate("/admin")}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white"
                    >
                      <Shield className="w-4 h-4" />
                      <span>Administración</span>
                    </button>
                  )}
                </div>
              )}
            </nav>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <Link
                to="/profile"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <UserIcon className="w-4 h-4 text-slate-400" />
                <span>Mi Perfil ({displayName})</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 text-rose-600 text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 backdrop-blur border-t border-slate-200/80 grid grid-cols-5 px-1"
      >
        {primaryNav.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive ? "text-emerald-700 font-semibold" : "text-slate-500"
              }`
            }
          >
            {item.icon}
            <span className="truncate max-w-full px-1">{item.shortName}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default MainLayout;