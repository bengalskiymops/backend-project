# Домашняя бухгалтерия

## Описание
Веб-сервис (REST API) для личного и семейного учёта расходов. Позволяет регистрироваться, вести траты по категориям, фильтровать и постранично просматривать историю, а также смотреть сводку за месяц.

## Роли
- **user** — управляет только своими категориями и расходами, смотрит свою статистику.
- **admin** — имеет права `user` и дополнительно может просматривать список всех пользователей.

## Сущности
| Сущность | Поля и типы |
| --- | --- |
| `users` | `id` (INTEGER, PK), `email` (VARCHAR, UNIQUE, NOT NULL), `password_hash` (TEXT, NOT NULL), `role` (VARCHAR, NOT NULL, DEFAULT `'user'`), `created_at` (TIMESTAMPTZ, NOT NULL) |
| `categories` | `id` (INTEGER, PK), `name` (VARCHAR, NOT NULL), `user_id` (INTEGER, FK -> `users.id`, NOT NULL) |
| `expenses` | `id` (INTEGER, PK), `amount` (NUMERIC(10,2), NOT NULL), `description` (VARCHAR(255)), `spent_at` (DATE, NOT NULL), `category_id` (INTEGER, FK -> `categories.id`, NOT NULL), `user_id` (INTEGER, FK -> `users.id`, NOT NULL) |

## Связи
- `users` -> `categories`: один ко многим (у пользователя много категорий).
- `users` -> `expenses`: один ко многим (у пользователя много расходов).
- `categories` -> `expenses`: один ко многим (в категории много расходов).

## Действия
1. Зарегистрироваться и войти в систему (JWT).
2. Создать, переименовать и удалить категорию.
3. Добавить расход с привязкой к категории и дате.
4. Посмотреть список расходов с пагинацией и фильтрами по датам и категории.
5. Изменить или удалить свой расход.
6. Посмотреть сумму расходов по категориям за выбранный месяц.
7. Администратору — посмотреть список пользователей.

## Адреса API
| Метод | Адрес | Что делает |
| --- | --- | --- |
| POST | `/api/auth/register` | Регистрация пользователя |
| POST | `/api/auth/login` | Вход и выдача токена |
| GET | `/api/expenses?from=2026-01-01&to=2026-01-31&categoryId=2&page=1` | Список расходов с фильтрами и пагинацией |
| POST | `/api/expenses` | Добавить расход |
| PATCH | `/api/expenses/:id` | Изменить расход |
| DELETE | `/api/expenses/:id` | Удалить расход |
| GET | `/api/categories/:id/expenses` | Расходы одной категории |
| GET | `/api/stats/monthly?month=2026-01` | Сумма по категориям за месяц |
| GET | `/api/users` | Список пользователей (для роли `admin`) |