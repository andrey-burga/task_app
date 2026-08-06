import React from 'react';

interface HeaderProps {
  title: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
      {/* Título Dinámico de la Página */}
      <h2 className="text-xl font-bold text-slate-800">{title}</h2>

      {/* Acciones Rápidas */}
      <div className="flex items-center gap-4">
        <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1 rounded-full">
          ● Sistema Online
        </span>
        
        <button className="p-2 hover:bg-slate-100 rounded-full relative text-slate-600">
          🔔
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <hr className="w-px h-6 bg-slate-200" />

        <button className="text-sm font-medium text-red-600 hover:text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
          Cerrar Sesión
        </button>
      </div>
    </header>
  );
};