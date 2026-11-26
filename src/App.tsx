import { useEffect } from 'react'
import type { RequestState } from './store'
import { useTasksStore } from './store'
import './styles.css'

const STATUS_RU: Record<RequestState<unknown>['status'], string> = {
  idle: 'ожидание',
  loading: 'загрузка',
  error: 'ошибка',
  success: 'успех',
}

export default function App() {
  const tasks = useTasksStore((state) => state.tasks)
  const loadTasks = useTasksStore((state) => state.loadTasks)

  // Первичная загрузка: GET /tasks/ при открытии страницы.
  useEffect(() => {
    void loadTasks()
  }, [loadTasks])

  return (
    <div className="app">
      <header className="hero">
        <span className="badge">КТ 4 · Axios + Zustand</span>
        <h1>Менеджер задач</h1>
        <p className="hero__lead">
          Список приходит с FastAPI (<code>http://localhost:8000</code>). Состояние запроса —
          дискриминированный union, данные и загрузка — в Zustand-хранилище.
        </p>
      </header>

      <div className="toolbar">
        <button className="btn" onClick={() => void loadTasks()} disabled={tasks.status === 'loading'}>
          Обновить список
        </button>
        <button
          className="btn btn--ghost"
          onClick={() => void loadTasks(true)}
          disabled={tasks.status === 'loading'}
        >
          Смоделировать ошибку
        </button>
        <span className={`status status--${tasks.status}`}>
          {tasks.status} · {STATUS_RU[tasks.status]}
        </span>
      </div>

      <section className="panel">
        {tasks.status === 'idle' && <p className="hint">Список ещё не запрашивался.</p>}

        {tasks.status === 'loading' && (
          <div className="loading" role="status">
            <span className="spinner" aria-hidden="true" />
            Загружаем задачи с FastAPI…
          </div>
        )}

        {tasks.status === 'error' && (
          <div className="error" role="alert">
            <strong>Запрос завершился ошибкой</strong>
            <p>{tasks.message}</p>
            <button className="btn btn--small" onClick={() => void loadTasks()}>
              Повторить запрос
            </button>
          </div>
        )}

        {tasks.status === 'success' && tasks.data.length === 0 && (
          <p className="hint">Сервер вернул пустой список.</p>
        )}

        {tasks.status === 'success' && tasks.data.length > 0 && (
          <ul className="tasks">
            {tasks.data.map((task) => (
              <li key={task.id} className="task">
                <span className="task__dot" style={{ background: task.category.color }} aria-hidden="true" />
                <div className="task__body">
                  <h2>
                    {task.title}
                    <span className="task__id">#{task.id}</span>
                  </h2>
                  <p>{task.description || 'Без описания'}</p>
                  <div className="task__tags">
                    <span className="tag">{task.category.name}</span>
                    <span className={task.is_completed ? 'tag tag--done' : 'tag'}>
                      {task.is_completed ? 'выполнена' : 'в работе'}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="footer">
        GET <code>/tasks/</code> · CORS: <code>http://localhost:5173</code> · хранилище:{' '}
        <code>src/store.ts</code>
      </footer>
    </div>
  )
}
