import sqlite3
import os
from contextlib import contextmanager

# Use /data/app.db for persistent storage in production, local for dev
DB_PATH = os.environ.get("DATABASE_PATH", "/data/app.db" if os.path.exists("/data") else "app.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


@contextmanager
def get_db():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                phone TEXT,
                location TEXT DEFAULT 'Kingston',
                balance REAL DEFAULT 0.0,
                rating REAL DEFAULT 0.0,
                total_ratings INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                category TEXT NOT NULL,
                location TEXT NOT NULL,
                budget REAL NOT NULL,
                commission_rate REAL DEFAULT 0.10,
                status TEXT DEFAULT 'open',
                poster_id INTEGER NOT NULL,
                worker_id INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                completed_at TIMESTAMP,
                FOREIGN KEY (poster_id) REFERENCES users(id),
                FOREIGN KEY (worker_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS marketplace_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                category TEXT NOT NULL,
                price REAL NOT NULL,
                condition TEXT DEFAULT 'Good',
                image_url TEXT,
                seller_id INTEGER NOT NULL,
                buyer_id INTEGER,
                status TEXT DEFAULT 'available',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (seller_id) REFERENCES users(id),
                FOREIGN KEY (buyer_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task_id INTEGER,
                item_id INTEGER,
                payer_id INTEGER NOT NULL,
                payee_id INTEGER NOT NULL,
                amount REAL NOT NULL,
                commission REAL DEFAULT 0.0,
                net_amount REAL NOT NULL,
                payment_type TEXT NOT NULL,
                status TEXT DEFAULT 'completed',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (task_id) REFERENCES tasks(id),
                FOREIGN KEY (item_id) REFERENCES marketplace_items(id),
                FOREIGN KEY (payer_id) REFERENCES users(id),
                FOREIGN KEY (payee_id) REFERENCES users(id)
            );
        """)
