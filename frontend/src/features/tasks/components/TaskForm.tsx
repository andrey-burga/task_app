import { useState } from "react"

interface Props {
    onCreate: (title: string, description: string) => void
}

export default function TaskForm({ onCreate }: Props) {
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        // Una pequeña validación para no crear tareas vacías por error
        if (!title.trim()) return

        onCreate(title, description)
        setTitle("")
        setDescription("")
    }

    return (
        <form 
            onSubmit={handleSubmit} 
            className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100 space-y-4"
        >
            <h2 className="text-xl font-bold text-gray-800 mb-2">Crear nueva tarea</h2>
            
            {/* Input de Título */}
            <div className="flex flex-col space-y-1">
                <label className="text-sm font-medium text-gray-700">Título</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej. Comprar la cena"
                    required
                    className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm"
                />
            </div>

            {/* Textarea de Descripción */}
            <div className="flex flex-col space-y-1">
                <label className="text-sm font-medium text-gray-700">Descripción (opcional)</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detalla un poco más tu tarea..."
                    rows={3}
                    className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm resize-none"
                />
            </div>

            {/* Botón de Enviar */}
            <button 
                type="submit"
                className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg shadow-sm hover:shadow transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
                Crear Tarea
            </button>
        </form>
    )
}