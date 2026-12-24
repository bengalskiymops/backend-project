-- Тестовые данные для проверки JOIN
INSERT INTO users (email, password_hash, role) VALUES
  ('user@example.com', 'hash_demo_user', 'user'),
  ('admin@example.com', 'hash_demo_admin', 'admin');

INSERT INTO categories (name, user_id) VALUES
  ('Продукты', 1),
  ('Транспорт', 1);

INSERT INTO expenses (amount, description, spent_at, category_id, user_id) VALUES
  (1250.00, 'Закупка на неделю', '2026-01-12', 1, 1),
  (320.00, 'Проездной', '2026-01-15', 2, 1);

-- JOIN-запрос: расходы пользователя вместе с названием категории и email
SELECT
  e.id,
  u.email,
  c.name AS category_name,
  e.amount,
  e.spent_at,
  e.description
FROM expenses e
JOIN users u ON e.user_id = u.id
JOIN categories c ON e.category_id = c.id
ORDER BY e.spent_at DESC, e.id DESC;
-- Результат выполнения:
-- id=2 | user@example.com | Транспорт | 320.00 | 2026-01-15 | Проездной
-- id=1 | user@example.com | Продукты  | 1250.00 | 2026-01-12 | Закупка на неделю