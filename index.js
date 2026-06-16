const express = require("express")
const cors = require("cors")
require("dotenv").config()
const cookieParser = require("cookie-parser")
const connectDB = require("./config/db.config")
const AuthRouter = require("./router/auth.routes")
const UserRouter = require("./router/user.routes")
const errorMiddleware = require("./middleware/error.middleware")
const CotegoryRouter = require("./router/cotegory.routes")
const { UploadRouter } = require("./router/upload.routes")
const { SuperAdminRouter } = require("./router/superadmin.routes")
const MadelRouter = require("./router/madel.routes")
const { AdminPanelRouter } = require("./router/adminPanel.routes")
const logger = require("./utils/logger")
const SevedRouter = require("./router/saved.routes")

const app = express()

const PORT = process.env.PORT || 4001

app.use(cors({ origin: true, credentials: true }))
app.use(express.json())
app.use(cookieParser())

connectDB()

// Rasmlarni ko'rish uchun static yo'llar:
// Kategoriya rasmlari: GET /images/categories/chevrolet-timestamp.jpg
// Model rasmlari:      GET /images/models/cobalt-ichki-timestamp.jpg 
app.use("/images", express.static("upload/images"))

app.use(AuthRouter)
app.use(UserRouter)
app.use(CotegoryRouter)
app.use(UploadRouter)
app.use(SuperAdminRouter)
app.use(MadelRouter)
app.use(AdminPanelRouter)
app.use(SevedRouter)

app.use(errorMiddleware)

app.listen(PORT, () => {
    logger.info(`Server started on port ${PORT}`)
    console.log("Ishladi: " + PORT)
})
