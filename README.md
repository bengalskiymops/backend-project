# Backend Проект — «Домашняя бухгалтерия» (Budget API)

Итоговый проект по дисциплине «Backend ч. 1»: REST API для личного и семейного учёта расходов на Node.js (Express) с базой данных PostgreSQL.

## Отчёт по работе
Отчёт с описанием реализации и скриншотами: [`docs/Гальский Отчет по Проекту.pdf`](docs/Гальский%20Отчет%20по%20Проекту.pdf)

## Описание

Веб-сервис (REST API) для учёта расходов. Пользователи регистрируются, ведут траты по категориям, фильтруют и постранично просматривают историю, смотрят сводку за месяц. Подробное описание сущностей, связей и адресов API — в файле [`project.md`](project.md), обоснование внешних ключей (`ON DELETE CASCADE` / `RESTRICT`) — в [`answers.md`](answers.md).

## Структура репозитория

```
.
├── api/                     # Приложение Node.js (Express + pg)
│   ├── app.js               # Точка входа: /health, подключение роутера, 404, обработчик ошибок
│   ├── db.js                # Пул подключений к PostgreSQL (pg.Pool), настройки из .env
│   ├── routes/expenses.js   # CRUD расходов: список с фильтрами и пагинацией, создание, изменение, удаление
│   ├── middleware/          # checkApiKey (x-api-key), errorHandler (в т.ч. ошибки PostgreSQL)
│   ├── errors/HttpError.js  # Класс ошибки с HTTP-статусом
│   ├── .env                 # Настройки окружения (порт, БД, API-ключ)
│   └── package.json         # Зависимости: express, pg, dotenv
├── docs/                    # Отчёт по проекту (PDF)
├── postman/                 # Postman-коллекция «Budget API - Localhost» для тестирования
├── schema.sql               # DDL: таблицы users, categories, expenses + индексы
├── project_queries.sql      # Тестовые данные и проверочный JOIN-запрос
├── project.md               # Описание проекта: сущности, связи, действия, адреса API
└── answers.md               # Пояснения к этапу 2 (выбор ON DELETE)
```

## Технологии

- **Node.js + Express** — HTTP-сервер и маршрутизация
- **PostgreSQL** — хранение данных (таблицы `users`, `categories`, `expenses`)
- **pg** — драйвер PostgreSQL с пулом подключений
- **dotenv** — конфигурация через `.env`

## Подготовка базы данных (pgAdmin)

1. Создать базу данных `budget_project`.
2. Открыть Query Tool и выполнить `schema.sql` — создаются таблицы `users`, `categories`, `expenses` и индексы.
3. При необходимости выполнить `project_queries.sql` — вставляет тестовых пользователей, категории и расходы и выполняет JOIN-запрос для проверки.

## Запуск API

```bash
cd api
npm install
npm start     # или: npm run dev (node --watch)
```

Перед запуском заполнить `api/.env`:

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=budget_project
DB_USER=postgres
DB_PASSWORD=<пароль от PostgreSQL>
API_KEY=budget-dev-key
```

Сервер поднимается на `http://localhost:3000`, проверка живости — `GET /health`.

## Тестирование (Postman)

1. Импортировать коллекцию `postman/Budget API - Localhost.postman_collection.json` в Postman.
2. Коллекция уже содержит настройку авторизации (`x-api-key: budget-dev-key`) на уровне коллекции.
3. Выполнить группы запросов:
   - **Базовые проверки** — `GET /health` (200) и несуществующий маршрут (404);
   - **CRUD расходов** — создание (201), чтение списка и одного расхода, PATCH, DELETE;
   - **Фильтры и пагинация** — `page`/`limit`, `categoryId`, `from`/`to`, пустая страница;
   - **Проверки ошибок** — запрос без ключа (401), неверный id (400), несуществующий расход (404), несуществующая категория (400, код БД 23503), битый JSON (400).
