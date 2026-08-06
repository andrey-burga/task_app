import type { Task } from "../../../types/task"
import { useState } from "react"

interface Props {
  task: Task
  onDelete: (id: number) => void
  onToggle: (id: number) => void
  onEdit: (id: number, title: string) => void
}

export default function TaskItem({ task, onDelete, onToggle, onEdit }: Props) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(task.title)

  const handleSave = () => {
    if (title.trim() !== "") {
      onEdit(task.id, title)
      setIsEditing(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSave()
    } else if (e.key === "Escape") {
      setTitle(task.title)
      setIsEditing(false)
    }
  }

  return (
    <div className={`
      flex items-center justify-between p-4 rounded-xl border transition-all duration-200 group
      ${task.completed
        ? 'bg-gray-50/60 border-gray-100'
        : 'bg-white border-gray-100 shadow-sm hover:border-indigo-100 hover:shadow'
      }
    `}>
      <div className="flex items-center space-x-3 flex-1 min-w-0">
        {/* Checkbox personalizado */}
        <label className="relative flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
          />
          <div className={`
            h-5 w-5 rounded-md border transition-all duration-200 flex items-center justify-center
            peer-checked:bg-green-500 peer-checked:border-green-500
            peer-focus-visible:ring-2 peer-focus-visible:ring-green-300
            ${task.completed ? 'border-green-500' : 'border-gray-300 bg-white hover:border-indigo-400'}
          `}>
            {task.completed && (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            )}
          </div>
        </label>

        {/* Contenedor del Título / Input de Edición */}
        <div className="flex-1 min-w-0 flex items-center space-x-2">
          {!isEditing ? (
            <>
              <span className={`
                text-sm font-medium truncate transition-all duration-200 select-none flex-1
                ${task.completed ? 'text-gray-400 line-through decoration-gray-300' : 'text-gray-700'}
              `}>
                {task.title}
              </span>
              
              {/* Botón Icono: Editar */}
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 opacity-0 group-hover:opacity-100 transition-all duration-200"
                title="Editar tarea"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-1 flex-1">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={handleKeyDown}
                className="text-sm font-medium text-gray-700 border-b-2 border-indigo-500 focus:outline-none bg-transparent flex-1 py-0.5"
                autoFocus
              />
              
              {/* Botón Icono: Guardar */}
              <button
                onClick={handleSave}
                className="p-1 rounded-md text-green-600 hover:bg-green-50 transition-colors"
                title="Guardar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </button>

              {/* Botón Icono: Cancelar */}
              <button
                onClick={() => {
                  setTitle(task.title)
                  setIsEditing(false)
                }}
                className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                title="Cancelar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Botón Icono: Eliminar */}
      <button
        onClick={() => onDelete(task.id)}
        className="ml-2 p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
        title="Eliminar tarea"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.34 6m-4.72 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
        </svg>
      </button>
    </div>
  )
}