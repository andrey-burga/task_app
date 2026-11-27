import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center text-sm max-md:px-4 py-20 min-h-[60vh]">
      {/* Título Principal - Ahora va de un gris muy oscuro a un gris medio */}
      <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-500 bg-clip-text text-transparent">
        404 No encontrado
      </h1>

      {/* Línea Divisoria - Ahora va de gris medio a un gris muy suave */}
      <div className="h-px w-80 rounded bg-gradient-to-r from-gray-400 to-gray-200 my-5 md:my-7" />

      {/* Texto Descriptivo - Cambiado de text-gray-400 a text-gray-600 para que sea legible en fondo blanco */}
      <p className="md:text-xl text-gray-600 max-w-lg text-center">
        La página que busca no existe o se ha movido.
      </p>

      {/* Botón de Retorno - Invertido: fondo oscuro (bg-gray-900) y texto blanco (text-white) */}
      <Link 
        to="/" 
        className="group flex items-center gap-1 bg-gray-900 hover:bg-gray-800 px-7 py-2.5 text-white rounded-full mt-10 font-medium active:scale-95 transition-all shadow-sm"
      >
        Volver al inicio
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