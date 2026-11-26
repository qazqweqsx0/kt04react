import axios from 'axios'
import { create } from 'zustand'

const API_URL = 'http://localhost:8000' // FastAPI

/** Category из models/item.py: цвет приходит строкой "#4caf50". */
export interface Category {
  name: string
  color: string
}

/** Task из models/item.py — схема запроса (POST /tasks/). */
export interface Task {
  id: number
  title: string
  description: string
  is_completed: boolean
  category: Category
  internal_note: string
}

/** TaskOut — то, что реально возвращает API (response_model=TaskOut): без internal_note. */
export type TaskOut = Omit<Task, 'internal_note'>

/**
 * Состояние запроса: дискриминированный union по полю status.
 * Невозможные комбинации (loading + data, success без data) не представимы.
 */
export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T }

/** Один типизированный Axios-клиент на всё приложение. */
export const api = axios.create({ baseURL: API_URL })

/** Любая ошибка запроса → короткий текст для интерфейса (включая 422 Pydantic). */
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

/**
 * GET /tasks/. Роут объявлен без response_model, поэтому сервер отдаёт полную
 * схему Task вместе с internal_note — служебное поле отбрасываем на клиенте.
 */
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
  /** Данные и состояние их загрузки живут в одном месте. */
  tasks: RequestState<TaskOut[]>
  /** simulateError = true уводит запрос на недоступный порт (демо состояния error). */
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
      // Небольшая задержка: на локальном API состояние loading иначе не разглядеть.
      const [data] = await Promise.all([request, new Promise((resolve) => setTimeout(resolve, 400))])
      set({ tasks: { status: 'success', data } })
    } catch (error) {
      set({ tasks: { status: 'error', message: errorMessage(error) } })
    }
  },
}))
