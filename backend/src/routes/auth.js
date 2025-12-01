import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { v4 as uuidv4 } from "uuid"
import { getDatabase } from "../database/db.js"
import { authenticateToken } from "../middleware/auth.js"

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

// Register
router.post("/register", async (req, res, next) => {
  try {
    const { username, name, email, password } = req.body

    if (!username || !password || !name) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const db = getDatabase()
    const hashedPassword = await bcrypt.hash(password, 10)
    const userId = uuidv4()

    await db.run(`INSERT INTO users (id, username, name, email, password) VALUES (?, ?, ?, ?, ?)`, [
      userId,
      username,
      name,
      email,
      hashedPassword,
    ])

    // Create default settings
    const settingsId = uuidv4()
    await db.run(`INSERT INTO settings (id, user_id) VALUES (?, ?)`, [settingsId, userId])

    const token = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: "24h" })

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: { id: userId, username, name, email },
    })
  } catch (error) {
    if (error.message.includes("UNIQUE constraint failed")) {
      return res.status(409).json({ error: "Username or email already exists" })
    }
    next(error)
  }
})

// Login
router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" })
    }

    const db = getDatabase()
    const user = await db.get(`SELECT id, username, name, password FROM users WHERE username = ?`, [username])

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: "24h" })

    res.json({
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username, name: user.name },
    })
  } catch (error) {
    next(error)
  }
})

// Get current user
router.get("/me", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const user = await db.get(`SELECT id, username, name, email FROM users WHERE id = ?`, [req.userId])

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({ user })
  } catch (error) {
    next(error)
  }
})

export default router
