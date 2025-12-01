import express from "express"
import multer from "multer"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"
import { v4 as uuidv4 } from "uuid"
import { authenticateToken } from "../middleware/auth.js"

const router = express.Router()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uploadDir = path.join(__dirname, "../../uploads")

// Ensure uploads directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image files allowed"))
    } else {
      cb(null, true)
    }
  },
})

// Upload single image
router.post("/image", authenticateToken, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" })
  }

  const imageUrl = `/uploads/${req.file.filename}`
  res.json({
    message: "Image uploaded successfully",
    url: imageUrl,
    filename: req.file.filename,
  })
})

// Upload multiple images
router.post("/images", authenticateToken, upload.array("images", 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: "No files uploaded" })
  }

  const urls = req.files.map((file) => ({
    url: `/uploads/${file.filename}`,
    filename: file.filename,
  }))

  res.json({
    message: "Images uploaded successfully",
    images: urls,
  })
})

export default router
