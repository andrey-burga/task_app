import type { Task } from "../../../types/task";
import TaskItem from "./TaskItem";

interface Props {
  tasks: Task[];
  focusedTaskId?: number | null;
  onDelete: (id: number) => void;
  onToggle: (id: number) => void;
  onEdit: (id: number, title: string) => void;
  onFocusTask?: (id: number) => void;
}

export default function TaskList({
  tasks,
  focusedTaskId,
  onDelete,
  onToggle,
  onEdit,
  onFocusTask,
}: Props) {
  return (
    <div className="space-y-2.5">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isFocused={focusedTaskId === task.id}
          onDelete={onDelete}
          onToggle={onToggle}
          onEdit={onEdit}
          onFocusTask={onFocusTask}
        />
      ))}
    </div>
  );
}