import { Link } from 'react-router-dom';

export default function Forbidden403() {
  return (
    <div className="flex flex-col items-center justify-center text-sm max-md:px-4 py-20 min-h-[60vh]">
      {/* Icono de Candado Minimalista */}
      <div className="mb-4 text-gray-400 p-3 bg-gray-50 rounded-full border border-gray-100">
        <svg 
          width="32" 
          height="32" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="1.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>

      {/* Título Principal */}
      <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-500 bg-clip-text text-transparent">
        403 Forbidden
      </h1>

      {/* Línea Divisoria */}
      <div className="h-px w-80 rounded bg-gradient-to-r from-gray-400 to-gray-200 my-5 md:my-7" />

      {/* Texto Descriptivo */}
      <p className="md:text-xl text-gray-600 max-w-lg text-center">
        No tienes los permisos necesarios para acceder a este apartado.
      </p>

      {/* Botón de Retorno */}
      <Link 
        to="/login" 
        className="group flex items-center gap-1 bg-gray-900 hover:bg-gray-800 px-7 py-2.5 text-white rounded-full mt-10 font-medium active:scale-95 transition-all shadow-sm"
      >
        Iniciar sesion
        <svg 
          className="group-hover:translate-x-0.5 transition" 
          width="22" 
          height="22" 
          viewBox="0 0 22 22" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            d="M4.583 11h12.833m0 0L11 4.584M17.416 11 11 17.417" 
            stroke="#FFFFFF" 
            strokeWidth="1.8" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </div>
  );
}