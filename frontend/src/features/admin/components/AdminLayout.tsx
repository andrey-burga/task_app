import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface AdminLayoutProps {
  children: React.ReactNode;
  pageTitle: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, pageTitle }) => {
  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-900 font-sans antialiased">
      {/* Menú Lateral Fijo */}
      <Sidebar />

      {/* Contenido Derecho de la Pantalla */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={pageTitle} />
        
        {/* Espacio donde se renderizará cada página específica */}
        <main className="flex-1 p-8 overflow-y-auto max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};