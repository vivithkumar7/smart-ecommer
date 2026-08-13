-- ============================================================
-- Smart E-Commerce Platform — SQLite Schema
-- Matches fastapi_backend/app/models/*.py after the Postgres -> SQLite
-- switch (GUID stored as 32-char hex text, images stored as JSON text).
--
-- You normally do NOT need to run this by hand — FastAPI creates the
-- ecommerce.db file and these tables automatically on first startup via
-- Base.metadata.create_all(). Use this file if you want to inspect the
-- schema, seed data manually with `sqlite3 ecommerce.db < schema.sql`,
-- or hand it to someone who isn't running the app.
-- ============================================================

PRAGMA foreign_keys = ON;

-- ------------------------------------------------------------
-- USERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            CHAR(32)      PRIMARY KEY,
    name          VARCHAR(150)  NOT NULL,
    email         VARCHAR(255)  NOT NULL UNIQUE,
    password      VARCHAR(255),                                  -- nullable: social-login-only users
    role          VARCHAR(20)   NOT NULL DEFAULT 'customer'
                  CHECK (role IN ('admin', 'staff', 'customer')),
    auth0_sub     VARCHAR(255)  UNIQUE,                           -- e.g. 'google-oauth2|1234567'
    provider      VARCHAR(50)   NOT NULL DEFAULT 'local',         -- local / google / facebook
    is_active     BOOLEAN       NOT NULL DEFAULT 1,
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME
);

CREATE INDEX IF NOT EXISTS ix_users_email     ON users (email);
CREATE INDEX IF NOT EXISTS ix_users_auth0_sub ON users (auth0_sub);

-- ------------------------------------------------------------
-- PRODUCTS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    id            CHAR(32)      PRIMARY KEY,
    name          VARCHAR(255)  NOT NULL,
    description   TEXT,
    price         DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    stock         INTEGER       NOT NULL DEFAULT 0 CHECK (stock >= 0),
    images        TEXT          DEFAULT '[]',                     -- JSON-encoded array of image URLs
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME
);

CREATE INDEX IF NOT EXISTS ix_products_name ON products (name);

-- ------------------------------------------------------------
-- CART
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cart (
    id            CHAR(32)  PRIMARY KEY,
    user_id       CHAR(32)  NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    product_id    CHAR(32)  NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity      INTEGER   NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at    DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (user_id, product_id)
);

CREATE INDEX IF NOT EXISTS ix_cart_user_id    ON cart (user_id);
CREATE INDEX IF NOT EXISTS ix_cart_product_id ON cart (product_id);

-- ------------------------------------------------------------
-- ORDERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id            CHAR(32)      PRIMARY KEY,
    user_id       CHAR(32)      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_amount  DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    status        VARCHAR(20)   NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS ix_orders_user_id ON orders (user_id);
CREATE INDEX IF NOT EXISTS ix_orders_status  ON orders (status);

-- ------------------------------------------------------------
-- ORDER ITEMS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
    id                  CHAR(32)      PRIMARY KEY,
    order_id            CHAR(32)      NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id          CHAR(32)      NOT NULL REFERENCES products(id),
    quantity            INTEGER       NOT NULL DEFAULT 1 CHECK (quantity > 0),
    price_at_purchase   DECIMAL(10,2) NOT NULL CHECK (price_at_purchase >= 0)
);

CREATE INDEX IF NOT EXISTS ix_order_items_order_id   ON order_items (order_id);
CREATE INDEX IF NOT EXISTS ix_order_items_product_id ON order_items (product_id);
