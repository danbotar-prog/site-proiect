CREATE TABLE orders (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL CHECK(status IN ('demo','pending','paid')),
    items TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    shipping INTEGER NOT NULL,
    stripe_session TEXT UNIQUE
);
--> statement-breakpoint
CREATE INDEX idx_orders_customer ON orders(user_id, created_at DESC);
