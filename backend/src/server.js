import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from "url"
import authRouter from "./routes/auth.js"
import itemsRouter from "./routes/items.js"
import settingsRouter from "./routes/settings.js"
import uploadRouter from "./routes/upload.js"
import financeRouter from "./routes/finance.js"
import { initializeDatabase } from "./database/db.js"

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ limit: "50mb", extended: true }))

// Static files for uploads
app.use("/uploads", express.static(path.join(__dirname, "../uploads")))

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "HF CNC Stock Flow API",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        me: "GET /api/auth/me",
      },
      items: {
        list: "GET /api/items",
        get: "GET /api/items/:id",
        create: "POST /api/items",
        update: "PUT /api/items/:id",
        delete: "DELETE /api/items/:id",
      },
      upload: {
        single: "POST /api/upload/image",
        multiple: "POST /api/upload/images",
      },
      settings: {
        get: "GET /api/settings",
        update: "PUT /api/settings",
      },
    },
  })
})

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Routes
app.use("/api/auth", authRouter)
app.use("/api/items", itemsRouter)
app.use("/api/settings", settingsRouter)
app.use("/api/upload", uploadRouter)
app.use("/api/finance", financeRouter)

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    status: err.status || 500,
  })
})

// Initialize database and start server
async function startServer() {
  try {
    await initializeDatabase()

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
      console.log(`API Documentation:`)
      console.log(`- POST   /api/auth/register`)
      console.log(`- POST   /api/auth/login`)
      console.log(`- POST   /api/items (add item)`)
      console.log(`- GET    /api/items (list items)`)
      console.log(`- POST   /api/upload (upload image)`)
      console.log(`- GET    /api/settings`)
      console.log(`- PUT    /api/settings (update settings)`)
    })
  } catch (error) {
    console.error("Failed to start server:", error)
    process.exit(1)
  }
}

startServer()
