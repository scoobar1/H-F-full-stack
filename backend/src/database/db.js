import sqlite3 from "sqlite3"
import { open } from "sqlite"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let db = null

export async function initializeDatabase() {
  const dbPath = path.join(__dirname, "../../database.sqlite")

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  })

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT,
      sku TEXT,
      description TEXT,
      quantity INTEGER,
      unit TEXT,
      min_level INTEGER,
      max_level INTEGER,
      location TEXT,
      purchase_price REAL,
      selling_price REAL,
      currency TEXT,
      category TEXT,
      supplier TEXT,
      brand TEXT,
      thickness TEXT,
      dimensions TEXT,
      weight TEXT,
      color TEXT,
      notes TEXT,
      images TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      currency TEXT DEFAULT 'EGP',
      language TEXT DEFAULT 'en',
      theme TEXT DEFAULT 'light',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      title TEXT,
      paid_amount REAL,
      remaining_amount REAL,
      type TEXT,
      client_name TEXT,
      client_phone TEXT,
      expected_time TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `)

  // Migration: Add thickness column if it doesn't exist
  try {
    await db.exec(`ALTER TABLE items ADD COLUMN thickness TEXT`)
    console.log("Added thickness column to items table")
  } catch (error) {
    // Column already exists, ignore error
    if (!error.message.includes('duplicate column name')) {
      console.error('Migration error:', error.message)
    }
  }

  console.log("Database initialized")
  return db
}

export function getDatabase() {
  if (!db) {
    throw new Error("Database not initialized")
  }
  return db
}
