import type { Task } from "../../../types/task"
import TaskItem from "./TaskItem"

interface Props {
  tasks: Task[]
  onDelete: (id: number) => void
  onToggle: (id: number) => void
  onEdit: (id: number, title: string) => void
}

export default function TaskList({ tasks, onDelete, onToggle, onEdit }: Props) {
  return (
    <div className="space-y-3 pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">      {tasks.length === 0 ? (
      /* Estado vacío */
      <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-gray-100 rounded-xl text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-500 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-700">¡Estás al día!</p>
        <p className="text-xs text-gray-400 mt-1">No tienes tareas pendientes por ahora.</p>
      </div>
    ) : (
      /* Lista de tareas */
      tasks.map((task) => (
        <div
          key={task.id}
          className="transition-all duration-300 transform hover:-translate-y-0.5"
        >
          <TaskItem
            task={task}
            onDelete={onDelete}
            onToggle={onToggle}
            onEdit={onEdit}
          />
        </div>
      ))
    )}
    </div>
  )
}