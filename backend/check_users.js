import { open } from "sqlite"
import sqlite3 from "sqlite3"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function checkUsers() {
    try {
        const db = await open({
            filename: path.join(__dirname, "database.sqlite"),
            driver: sqlite3.Database,
        })

        const users = await db.all("SELECT id, username, email, created_at FROM users")
        console.log("Users found:", JSON.stringify(users, null, 2))
    } catch (error) {
        console.error("Error checking users:", error)
    }
}

checkUsers()
