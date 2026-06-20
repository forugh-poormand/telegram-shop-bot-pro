-- Telegram Shop Bot Pro - PostgreSQL schema
CREATE TABLE IF NOT EXISTS bot_users (
  chat_id TEXT PRIMARY KEY,
  first_name TEXT,
  username TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_state (
  chat_id TEXT PRIMARY KEY REFERENCES bot_users(chat_id) ON DELETE CASCADE,
  current_level TEXT DEFAULT 'main',
  selected_category TEXT DEFAULT '',
  selected_subcategory TEXT DEFAULT '',
  pending_order_no TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS carts (
  id BIGSERIAL PRIMARY KEY,
  chat_id TEXT REFERENCES bot_users(chat_id) ON DELETE CASCADE,
  status TEXT DEFAULT 'open',
  reserved_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id BIGSERIAL PRIMARY KEY,
  cart_id BIGINT REFERENCES carts(id) ON DELETE CASCADE,
  product_key TEXT NOT NULL,
  product_name TEXT NOT NULL,
  category TEXT,
  subcategory TEXT,
  size TEXT DEFAULT '',
  color TEXT DEFAULT '',
  qty INTEGER DEFAULT 1,
  unit_price NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  order_no TEXT UNIQUE NOT NULL,
  chat_id TEXT REFERENCES bot_users(chat_id) ON DELETE SET NULL,
  cart_id BIGINT REFERENCES carts(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending_payment',
  payment_method TEXT DEFAULT '',
  total_amount NUMERIC DEFAULT 0,
  reserved_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_no TEXT REFERENCES orders(order_no) ON DELETE CASCADE,
  product_key TEXT NOT NULL,
  product_name TEXT NOT NULL,
  category TEXT,
  subcategory TEXT,
  size TEXT DEFAULT '',
  color TEXT DEFAULT '',
  qty INTEGER DEFAULT 1,
  unit_price NUMERIC DEFAULT 0
);

CREATE TABLE IF NOT EXISTS payments (
  id BIGSERIAL PRIMARY KEY,
  order_no TEXT REFERENCES orders(order_no) ON DELETE CASCADE,
  chat_id TEXT,
  telegram_file_id TEXT,
  status TEXT DEFAULT 'pending_review',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS favorites (
  id BIGSERIAL PRIMARY KEY,
  chat_id TEXT REFERENCES bot_users(chat_id) ON DELETE CASCADE,
  product_key TEXT NOT NULL,
  product_name TEXT,
  category TEXT,
  subcategory TEXT,
  image TEXT,
  unit_price NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(chat_id, product_key)
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id BIGSERIAL PRIMARY KEY,
  chat_id TEXT,
  role TEXT,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_carts_chat_status ON carts(chat_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_chat_created ON orders(chat_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_order_no ON orders(order_no);
CREATE INDEX IF NOT EXISTS idx_favorites_chat ON favorites(chat_id, created_at DESC);
