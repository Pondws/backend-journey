CREATE TABLE users (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

CREATE TABLE orders (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status     TEXT NOT NULL DEFAULT 'pending'
             CHECK (status IN ('pending', 'paid', 'shipped', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  order_id   INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  PRIMARY KEY (order_id, product_id)
);

INSERT INTO users (email, name) VALUES
  ('pond@example.com', 'Pond'),
  ('mint@example.com', 'Mint'),
  ('boss@example.com', 'Boss'),
  ('fah@example.com',  'Fah');

INSERT INTO products (name, price, stock) VALUES
  ('Keyboard',    1290.00, 20),
  ('Mouse',        590.00, 50),
  ('Monitor',     5990.00, 10),
  ('USB-C Cable',  199.00, 100),
  ('Webcam',      1490.00, 15);

INSERT INTO orders (user_id, status) VALUES
  (1, 'paid'), (1, 'shipped'), (2, 'paid'), (3, 'pending'), (2, 'cancelled');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 1290), (1, 2, 2, 590),
  (2, 3, 1, 5990),
  (3, 4, 3, 199),  (3, 2, 1, 590),
  (4, 5, 1, 1490), (4, 4, 2, 199),
  (5, 1, 1, 1290);

SELECT oi.order_id, SUM(oi.quantity * oi.unit_price) AS line_total
FROM order_items oi
GROUP BY order_id
ORDER BY order_id;

SELECT u.name, count(o.id)
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY count(o.id);

SELECT p.id, p.name, oi.quantity, o.status
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE o.status != 'cancelled'
GROUP BY oi.product_id = p.id;

SELECT p.id, p.name, sum(oi.quantity) AS total_quantity
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE o.status != 'cancelled'
GROUP BY p.id
ORDER BY total_quantity DESC
FETCH FIRST 3 ROWS WITH TIES;

SELECT u.name, SUM(oi.quantity * oi.unit_price) AS total
FROM orders o
JOIN users u ON u.id = o.user_id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status != 'cancelled'
GROUP BY u.id
HAVING SUM(oi.quantity * oi.unit_price) > 2000;
