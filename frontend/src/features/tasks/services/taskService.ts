import { api } from "../../../api/client"

export async function getTasks() {
    const response = await api.get("/tasks/")
    return response.data
}

export async function createTask(title: string, description: string) {
    const response = await api.post("/tasks/", { title, description })
    return response.data
}

export async function deleteTask(taskId: number) {
    await api.delete(`/tasks/${taskId}/`)
}

export async function updateTask(taskId: number, completed: boolean) {
    const response = await api.patch(`/tasks/${taskId}/`, { completed })
    return response.data
}

// Nueva función optimizada para editar cualquier campo (ej. el título)
export async function updateTaskFields(taskId: number, data: { title?: string; completed?: boolean }) {
    const response = await api.patch(`/tasks/${taskId}/`, data)
    return response.data
}