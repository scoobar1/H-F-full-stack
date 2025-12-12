import sqlite3 from "sqlite3"
import { open } from "sqlite"
import path from "path"
import { fileURLToPath } from "url"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function createAdmin() {
    try {
        const dbPath = path.join(__dirname, "../database.sqlite")
        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database,
        })

        const password = "password123"
        const hashedPassword = await bcrypt.hash(password, 10)
        const userId = uuidv4()
        const settingsId = uuidv4()

        // Check if user exists
        const existing = await db.get("SELECT * FROM users WHERE username = ?", ["admin"])
        if (existing) {
            console.log("User 'admin' already exists.")
            return
        }

        await db.run(`INSERT INTO users (id, username, name, email, password) VALUES (?, ?, ?, ?, ?)`, [
            userId,
            "admin",
            "Admin User",
            "admin@example.com",
            hashedPassword,
        ])

        // Create default settings
        await db.run(`INSERT INTO settings (id, user_id) VALUES (?, ?)`, [settingsId, userId])

        console.log("Admin user created successfully.")
        console.log("Username: admin")
        console.log("Password: password123")
    } catch (error) {
        console.error("Error creating admin:", error)
    }
}

createAdmin()
