DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name    VARCHAR(100) NOT NULL,
  user_id INTEGER      NOT NULL,
  CONSTRAINT categories_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT categories_user_name_unique UNIQUE (user_id, name)
);

CREATE TABLE expenses (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  amount      NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  description VARCHAR(255),
  spent_at    DATE          NOT NULL DEFAULT CURRENT_DATE,
  category_id INTEGER       NOT NULL,
  user_id     INTEGER       NOT NULL,
  CONSTRAINT expenses_category_id_fkey
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT,
  CONSTRAINT expenses_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_categories_user_id ON categories (user_id);
CREATE INDEX idx_expenses_user_id ON expenses (user_id);
CREATE INDEX idx_expenses_category_id ON expenses (category_id);
CREATE INDEX idx_expenses_spent_at ON expenses (spent_at);