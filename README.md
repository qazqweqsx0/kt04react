# КТ 4 — Axios + Zustand + FastAPI

Минимальный React + TypeScript проект: список задач с реального FastAPI.

## Запуск

```powershell
# 1. Бэкенд (уже настроен CORS на http://localhost:5173)
cd C:\Users\user206-11\Desktop\pythonbackkt1
python -m uvicorn main:app --reload

# 2. Фронтенд
cd C:\Users\user206-11\Desktop\kt04
pnpm install
pnpm dev
```

Открыть **http://localhost:5173** (именно `localhost`, не `127.0.0.1` — CORS разрешает только этот origin).

## Файлы

- `src/store.ts` — Pydantic-совместимые типы (`Category`, `Task`, `TaskOut`), `RequestState<T>`
  (idle / loading / error / success), `axios.create({ baseURL })`, Zustand-хранилище `useTasksStore`
  с данными и загрузкой `loadTasks`.
- `src/App.tsx` — интерфейс: кнопки «Обновить список» / «Смоделировать ошибку», бейдж состояния,
  спиннер, блок ошибки с повтором, список карточек.
- `src/styles.css`, `src/main.tsx`, `index.html`, `vite.config.ts`, `tsconfig.json`.

## Проверка состояний

- **success** — открыть страницу: загрузка `GET /tasks/` и карточки.
- **loading** — нажать «Обновить список» (спиннер + бейдж `loading`).
- **error** — нажать «Смоделировать ошибку»: запрос уходит на недоступный порт 9999,
  появляется сообщение и кнопка «Повторить запрос»; повтор возвращает success.

## Особенности API

- `GET /tasks/` объявлен без `response_model`, поэтому отдаёт `internal_note` — на клиенте поле
  отбрасывается, чтобы работать со схемой `TaskOut`.
- `tasks_db` хранится в памяти: после перезапуска uvicorn список пуст.
