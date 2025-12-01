import sqlite3 from "sqlite3"
import { open } from "sqlite"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let db = null

export async function initializeDatabase() {
  try {
    const dbDir = path.join(__dirname, "../data")
    const dbPath = path.join(dbDir, "stockflow.db")

    // Ensure data directory exists
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }

    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })

    await db.exec("PRAGMA foreign_keys = ON")

    // Create tables
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        sku TEXT,
        description TEXT,
        quantity INTEGER DEFAULT 0,
        unit TEXT DEFAULT 'pieces',
        min_level INTEGER DEFAULT 0,
        max_level INTEGER DEFAULT 0,
        location TEXT,
        purchase_price REAL,
        selling_price REAL,
        currency TEXT DEFAULT 'EGP',
        category TEXT,
        supplier TEXT,
        brand TEXT,
        dimensions TEXT,
        thickness TEXT,
        weight TEXT,
        color TEXT,
        notes TEXT,
        images TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      // Migration: Add thickness column if it doesn't exist
      try {
        await db.exec("ALTER TABLE items ADD COLUMN thickness TEXT");
      } catch (e) {
        // Column likely already exists, ignore
      }

      CREATE TABLE IF NOT EXISTS settings (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL UNIQUE,
        language TEXT DEFAULT 'en',
        currency TEXT DEFAULT 'EGP',
        theme TEXT DEFAULT 'light',
        items_per_page INTEGER DEFAULT 10,
        auto_backup BOOLEAN DEFAULT 1,
        low_stock_threshold INTEGER DEFAULT 10,
        notifications_enabled BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS inventory_log (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        action TEXT NOT NULL,
        quantity_changed INTEGER,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (item_id) REFERENCES items(id)
      );

      CREATE INDEX IF NOT EXISTS idx_items_user_id ON items(user_id);
      CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
      CREATE INDEX IF NOT EXISTS idx_inventory_log_user_id ON inventory_log(user_id);
      
      -- Create unique constraint for SKU per user (allows NULL values)
      CREATE UNIQUE INDEX IF NOT EXISTS idx_items_user_sku ON items(user_id, sku) WHERE sku IS NOT NULL;
    `)

    // Create default admin user if it doesn't exist
    await createDefaultUser()

    console.log("Database initialized successfully")
  } catch (error) {
    console.error("Database initialization error:", error)
    throw error
  }
}

async function createDefaultUser() {
  try {
    const existingUser = await db.get(`SELECT id FROM users WHERE username = ?`, ["admin"])

    if (!existingUser) {
      const userId = uuidv4()
      const hashedPassword = await bcrypt.hash("admin123", 10)

      await db.run(
        `INSERT INTO users (id, username, name, email, password) VALUES (?, ?, ?, ?, ?)`,
        [userId, "admin", "Admin User", "admin@hfcnc.com", hashedPassword]
      )

      // Create default settings
      const settingsId = uuidv4()
      await db.run(`INSERT INTO settings (id, user_id) VALUES (?, ?)`, [settingsId, userId])

      console.log("Default admin user created:")
      console.log("  Username: admin")
      console.log("  Password: admin123")
    }
  } catch (error) {
    console.error("Error creating default user:", error)
  }
}

export function getDatabase() {
  if (!db) {
    throw new Error("Database not initialized")
  }
  return db
}

export async function closeDatabase() {
  if (db) {
    await db.close()
  }
}
