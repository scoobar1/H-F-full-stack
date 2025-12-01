import express from "express"
import { getDatabase } from "../database/db.js"
import { authenticateToken } from "../middleware/auth.js"

const router = express.Router()

// Get settings
router.get("/", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const settings = await db.get(`SELECT * FROM settings WHERE user_id = ?`, [req.userId])

    if (!settings) {
      return res.status(404).json({ error: "Settings not found" })
    }

    res.json({ settings })
  } catch (error) {
    next(error)
  }
})

// Update settings
router.put("/", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const updates = req.body
    const fields = Object.keys(updates)
    const values = Object.values(updates)

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" })
    }

    values.push(req.userId)
    const setClause = fields.map((f) => `${f} = ?`).join(", ")

    await db.run(`UPDATE settings SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`, values)

    res.json({ message: "Settings updated successfully" })
  } catch (error) {
    next(error)
  }
})

export default router
