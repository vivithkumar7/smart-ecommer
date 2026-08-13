import sqlite3
import uuid
import json
import os
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB = os.path.abspath(os.path.join(BASE_DIR, '..', 'ecommerce.db'))


def main():
    conn = sqlite3.connect(DB)
    cur = conn.cursor()

    # Ensure products table exists
    cur.execute("""SELECT name FROM sqlite_master WHERE type='table' AND name='products'""")
    if not cur.fetchone():
        print("Products table not found in DB. Run migrations first.")
        return

    # Check if test product already exists
    cur.execute("SELECT id, name FROM products WHERE name = ?", ("Test Product",))
    row = cur.fetchone()
    if row:
        print("Test product already exists:", row[0], row[1])
        return

    product_id = str(uuid.uuid4())
    name = "Test Product"
    description = "This is a test product inserted for frontend testing."
    price = 49.99
    stock = 25
    images = json.dumps(["http://localhost:5173/images/product-1.svg"])  # frontend-served image
    created_at = datetime.utcnow().isoformat()

    cur.execute(
        "INSERT INTO products (id, name, description, price, stock, images, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (product_id, name, description, price, stock, images, created_at),
    )
    conn.commit()
    print("Inserted test product:", product_id)


if __name__ == '__main__':
    main()
