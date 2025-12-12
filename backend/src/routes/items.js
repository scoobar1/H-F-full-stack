import express from "express"
import { v4 as uuidv4 } from "uuid"
import { getDatabase } from "../database/db.js"
import { authenticateToken } from "../middleware/auth.js"

const router = express.Router()

// Get all items
router.get("/", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const { category, search } = req.query

    let query = "SELECT * FROM items WHERE user_id = ?"
    const params = [req.userId]

    if (category) {
      query += " AND category = ?"
      params.push(category)
    }

    if (search) {
      query += " AND (name LIKE ? OR sku LIKE ?)"
      params.push(`%${search}%`, `%${search}%`)
    }

    query += " ORDER BY created_at DESC"

    const items = await db.all(query, params)

    // Parse images JSON strings to arrays
    const itemsWithParsedImages = items.map(item => {
      if (item.images) {
        try {
          item.images = JSON.parse(item.images)
        } catch (e) {
          item.images = []
        }
      } else {
        item.images = []
      }
      return item
    })

    res.json({ items: itemsWithParsedImages })
  } catch (error) {
    next(error)
  }
})

// Get single item
router.get("/:id", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const item = await db.get(`SELECT * FROM items WHERE id = ? AND user_id = ?`, [req.params.id, req.userId])

    if (!item) {
      return res.status(404).json({ error: "Item not found" })
    }

    item.images = item.images ? JSON.parse(item.images) : []
    res.json({ item })
  } catch (error) {
    next(error)
  }
})

// Create item
router.post("/", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const itemId = uuidv4()
    const {
      name,
      sku,
      description,
      quantity,
      unit,
      minLevel,
      min_level,
      maxLevel,
      max_level,
      location,
      purchasePrice,
      purchase_price,
      sellingPrice,
      selling_price,
      currency,
      category,
      supplier,
      brand,
      dimensions,
      weight,
      color,
      notes,
      images,
      thickness,
    } = req.body

    if (!name) {
      return res.status(400).json({ error: "Item name is required" })
    }

    // Check if SKU already exists for this user (if SKU is provided)
    if (sku) {
      const existingItem = await db.get(
        `SELECT id FROM items WHERE sku = ? AND user_id = ?`,
        [sku, req.userId]
      )
      if (existingItem) {
        return res.status(409).json({ error: "An item with this SKU already exists" })
      }
    }

    await db.run(
      `INSERT INTO items (
        id, user_id, name, sku, description, quantity, unit, min_level, max_level,
        location, purchase_price, selling_price, currency, category, supplier, brand,
        dimensions, weight, color, notes, images, thickness
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        itemId,
        req.userId,
        name,
        sku || null,
        description,
        quantity || 0,
        unit || "pieces",
        minLevel || min_level || 0,
        maxLevel || max_level || 0,
        location,
        purchasePrice || purchase_price || null,
        sellingPrice || selling_price || null,
        currency || "EGP",
        category,
        supplier,
        brand,
        dimensions,
        weight,
        color,
        notes,
        JSON.stringify(images || []),
        thickness || null,
      ],
    )

    res.status(201).json({
      message: "Item created successfully",
      item: { id: itemId, ...req.body },
    })
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT" && error.message.includes("sku")) {
      return res.status(409).json({ error: "An item with this SKU already exists" })
    }
    next(error)
  }
})

// Helper function to convert field names and handle special fields
function prepareUpdateFields(updates) {
  const fieldMap = {
    minLevel: "min_level",
    maxLevel: "max_level",
    purchasePrice: "purchase_price",
    sellingPrice: "selling_price",
  }

  const prepared = {}
  for (const [key, value] of Object.entries(updates)) {
    const dbKey = fieldMap[key] || key
    // Handle images array - convert to JSON string
    if (key === "images" && Array.isArray(value)) {
      prepared[dbKey] = JSON.stringify(value)
    } else {
      prepared[dbKey] = value
    }
  }
  return prepared
}

// Update item
router.put("/:id", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const itemId = req.params.id
    const updates = prepareUpdateFields(req.body)

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No fields to update" })
    }

    // Verify ownership
    const item = await db.get(`SELECT user_id FROM items WHERE id = ?`, [itemId])
    if (!item || item.user_id !== req.userId) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    const fields = Object.keys(updates)
    const values = Object.values(updates)
    values.push(itemId)

    const setClause = fields.map((f) => `${f} = ?`).join(", ")
    await db.run(`UPDATE items SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, values)

    // Get updated item
    const updatedItem = await db.get(`SELECT * FROM items WHERE id = ?`, [itemId])
    if (updatedItem && updatedItem.images) {
      updatedItem.images = JSON.parse(updatedItem.images)
    }

    res.json({ message: "Item updated successfully", item: updatedItem })
  } catch (error) {
    next(error)
  }
})

// Delete item
router.delete("/:id", authenticateToken, async (req, res, next) => {
  try {
    const db = getDatabase()
    const itemId = req.params.id

    const item = await db.get(`SELECT user_id FROM items WHERE id = ?`, [itemId])
    if (!item || item.user_id !== req.userId) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    await db.run(`DELETE FROM items WHERE id = ?`, [itemId])
    res.json({ message: "Item deleted successfully" })
  } catch (error) {
    next(error)
  }
})

export default router
