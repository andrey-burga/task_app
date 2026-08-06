import React, { useState } from "react";
import { Outlet, NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../assets/Logo1.png";

const MainLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const { logout, user } = useAuth();
  const isAuthenticated = !!user;

  // 🛡️ Validar si el usuario actual es un nutricionista
  const isNutritionist = (user)?.role === 'nutritionist' || (user)?.isNutritionist; 
  console.log(user?.role)
  // Track the previous pathname to reset menus during render if the path changed
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setIsMobileMenuOpen(false);
    setIsUserDropdownOpen(false);
  }

  const navigationItems = [
    { name: "Products", href: "/products" },
    { name: "Dashboard", href: "/dashboard" },
    { name: "Nutrición", href: "/nutrition" },
    { name: "Tareas", href: "/tasks" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-gray-800 relative overflow-x-hidden selection:bg-indigo-500 selection:text-white">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-20 right-1/4 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* NAVBAR */}
      <header className="sticky top-5 z-50 px-4 md:px-8 max-w-7xl w-full mx-auto">
        <nav
          className="
            flex items-center justify-between
            rounded-full
            px-6 py-2.5
            bg-white/70 backdrop-blur-md 
            border border-white/50 
            shadow-[0_8px_30px_rgb(0,0,0,0.04)]
          "
        >
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <img src={Logo} alt="AWD" className="h-10 w-auto object-contain" />
          </Link>

          {/* DESKTOP MENU */}
          <div className="hidden md:flex items-center gap-1 bg-gray-50/50 p-1 rounded-full border border-gray-100">
            {navigationItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/50"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </div>

          {/* ACTIONS DESKTOP */}
          <div className="hidden md:flex items-center gap-3">
            
            {isAuthenticated && isNutritionist && (
              <div className="flex items-center space-x-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                <span className="text-xs font-semibold text-emerald-800">Panel Profesional</span>
                <button
                  type="button"
                  onClick={() => navigate('/nutritionist/dashboard')}
                  title="Cambiar al panel de nutricionista"
                  className="w-11 h-6 bg-emerald-600 rounded-full p-1 transition-colors duration-300 relative focus:outline-none shadow-sm cursor-pointer"
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 translate-x-5" />
                </button>
              </div>
            )}

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pr-3 rounded-full hover:bg-gray-100/80 transition"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {user?.avatar_url ? (
                      <img
                        src={user.avatar_url as string}
                        alt={(user?.name as string) || "Avatar"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (((user?.name as string) || "").substring(0, 2).toUpperCase() || "U")
                    )}
                  </div>

                  <span className="text-sm font-medium text-gray-700">{(user?.name as string) || "Mi Cuenta"}</span>
                  <svg
                    className={`w-4 h-4 text-gray-400 transition-transform ${
                      isUserDropdownOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl p-2 shadow-xl border border-gray-100 flex flex-col gap-1">
                    <div className="px-3 py-2 text-xs text-gray-400 font-medium">Conectado como {user?.email as string}</div>
                    <Link to="/profile" className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition">
                      Mi Perfil
                    </Link>
                    <hr className="border-gray-100 my-1" />
                    <button
                      onClick={logout}
                      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition font-medium"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 transition">
                  Ingresar
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 shadow-sm shadow-indigo-200 active:scale-95 transition-all"
                >
                  Empieza ahora
                </Link>
              </>
            )}
          </div>

          {/* MOBILE BUTTON */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-full hover:bg-gray-100 transition"
            aria-label="Toggle menu"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </nav>

        {/* MOBILE MENU */}
        <div
          className={`
            absolute left-4 right-4 top-20
            md:hidden
            transition-all duration-300 transform
            ${isMobileMenuOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-3"}
          `}
        >
          <div className="rounded-3xl bg-white/95 backdrop-blur-md border border-gray-100 shadow-xl p-5 flex flex-col gap-2">
            
            {isAuthenticated && isNutritionist && (
              <div className="flex items-center justify-between bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-200 mb-2">
                <span className="text-xs font-semibold text-emerald-800">Panel Profesional</span>
                <button
                  type="button"
                  onClick={() => navigate('/nutritionist/dashboard')}
                  className="w-11 h-6 bg-emerald-600 rounded-full p-1 transition-colors duration-300 relative focus:outline-none shadow-sm cursor-pointer"
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 translate-x-5" />
                </button>
              </div>
            )}

            {navigationItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    isActive ? "bg-indigo-50 text-indigo-600" : "text-gray-600 hover:bg-gray-50"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}

            <hr className="border-gray-100 my-2" />

            {isAuthenticated ? (
              <button
                onClick={logout}
                className="w-full py-2.5 text-center rounded-xl bg-red-50 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
              >
                Cerrar sesión
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3 mt-1">
                <Link to="/login" className="py-2.5 text-center rounded-xl border border-gray-200 text-sm font-medium hover:bg-gray-50 transition">
                  Ingresar
                </Link>
                <Link to="/register" className="py-2.5 text-center rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition">
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <main className="flex-grow z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-gray-200/70 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <img src={Logo} alt="AWD" className="h-9 w-auto object-contain" />
              <p className="mt-5 max-w-sm text-sm leading-7 text-gray-500">
                Plataforma todo en uno para gestionar productos, nutrición y productividad desde un único lugar.
              </p>
              <div className="mt-8 flex flex-wrap gap-6 text-sm font-medium">
                <Link className="text-gray-500 hover:text-gray-900 transition-colors" to="/">
                  Inicio
                </Link>
                <Link className="text-gray-500 hover:text-gray-900 transition-colors" to="/dashboard">
                  Dashboard
                </Link>
                <Link className="text-gray-500 hover:text-gray-900 transition-colors" to="/contact">
                  Contacto
                </Link>
                <Link className="text-gray-500 hover:text-gray-900 transition-colors" to="/privacy">
                  Privacidad
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">
                Mantente informado
              </span>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">Recibe novedades de AWD.</h3>
              <p className="mt-2 text-sm text-gray-500 max-w-md">
                Publicamos nuevas funciones, mejoras y herramientas para ayudarte a trabajar más rápido.
              </p>
              <form onSubmit={(e) => e.preventDefault()} className="mt-6 flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  placeholder="Correo electrónico"
                  className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gray-900 hover:bg-black text-white px-6 py-3 text-sm font-semibold transition"
                >
                  Suscribirme
                </button>
              </form>
            </div>
          </div>

          <div className="mt-14 border-t border-gray-200 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400">© 2026 AWD · Todos los derechos reservados.</p>
            <div className="flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/60 px-4 py-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-xs font-medium text-indigo-700">
                Proyecto en desarrollo • <strong className="font-semibold">25% completado</strong>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;