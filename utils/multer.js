const multer = require("multer")
const path = require("path")
const fs = require("fs")

// Papkalar: kategoriya va model rasmlari alohida
const categoryDir = "upload/images/categories"
const modelDir    = "upload/images/models"

;[categoryDir, modelDir].forEach((dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
})

// Nomni tozalash: "COBALT 2024" -> "cobalt_2024"
const cleanName = (name) => {
    if (!name) return "unknown"
    return name.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
}

// =============================================
// KATEGORIYA storage
// Nom: chevrolet-1718123456789.jpg
// =============================================
const categoryStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, categoryDir),
    filename: (req, file, cb) => {
        const ext  = path.extname(file.originalname).toLowerCase()
        const name = cleanName(req.body.Companiy)
        cb(null, `${name}-${Date.now()}${ext}`)
    }
})

// =============================================
// MODEL storage (3 ta rasm: ichki, tashqi, madel_rasmi)
// Nom: cobalt-ichki-1718123456789.jpg
// =============================================
const labelMap = ["ichki", "tashqi", "madel_rasmi"]

const modelStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, modelDir),
    filename: (req, file, cb) => {
        const ext   = path.extname(file.originalname).toLowerCase()
        const name  = cleanName(req.body.nomi)
        if (req._fileIndex === undefined) req._fileIndex = 0
        const label = labelMap[req._fileIndex] || `rasm_${req._fileIndex}`
        req._fileIndex++
        cb(null, `${name}-${label}-${Date.now()}${ext}`)
    }
})

// Ruxsat etilgan formatlar
const imageFileFilter = (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.test(ext)) {
        cb(null, true)
    } else {
        cb(new Error("Faqat rasm fayllari qabul qilinadi: jpeg, jpg, png, gif, webp"))
    }
}

const limit = { fileSize: 5 * 1024 * 1024 } // 5MB

const categoryUpload = multer({ storage: categoryStorage, fileFilter: imageFileFilter, limits: limit })
const modelUpload    = multer({ storage: modelStorage,    fileFilter: imageFileFilter, limits: limit })

// Eski "upload" saqlanadi (upload.routes.js uchun)
const upload = categoryUpload

module.exports = { upload, categoryUpload, modelUpload }
