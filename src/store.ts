import axios from 'axios'
import { create } from 'zustand'

const API_URL = 'http://localhost:8000'

export interface Category {
  name: string
  color: string
}

export interface Task {
  id: number
  title: string
  description: string
  is_completed: boolean
  category: Category
  internal_note: string
}

export type TaskOut = Omit<Task, 'internal_note'>

export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T }

export const api = axios.create({ baseURL: API_URL })

function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : 'Неизвестная ошибка'
  }
  if (!error.response) {
    return `Нет связи с API (${API_URL}). Запущен ли FastAPI на этом адресе?`
  }

  const detail = (error.response.data as { detail?: unknown } | undefined)?.detail
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (item as { msg?: unknown }).msg)
      .filter((msg): msg is string => typeof msg === 'string')
    return messages.join('; ') || `Данные отклонены (${error.response.status})`
  }
  if (typeof detail === 'string') return detail
  return `Сервер ответил HTTP ${error.response.status}`
}

async function getTasks(): Promise<TaskOut[]> {
  const { data } = await api.get<Task[]>('/tasks/')
  return data.map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    is_completed: task.is_completed,
    category: task.category,
  }))
}

interface TasksStore {
  tasks: RequestState<TaskOut[]>
  loadTasks: (simulateError?: boolean) => Promise<void>
}

export const useTasksStore = create<TasksStore>((set) => ({
  tasks: { status: 'idle' },

  loadTasks: async (simulateError = false) => {
    set({ tasks: { status: 'loading' } })
    try {
      const request = simulateError
        ? axios.get('http://localhost:9999/tasks/').then(() => [] as TaskOut[])
        : getTasks()
      const [data] = await Promise.all([request, new Promise((resolve) => setTimeout(resolve, 400))])
      set({ tasks: { status: 'success', data } })
    } catch (error) {
      set({ tasks: { status: 'error', message: errorMessage(error) } })
    }
  },
}))
