const { Router } = require("express")
const {
    getAllMadels,
    addMadel,
    getOneMadel,
    updateMadel,
    deleteMadel
} = require("../controller/modellar.controller")
const authorization = require("../middleware/authorization")
const madellarValidationMiddleware = require("../middleware/madellar.validation.middleware")
const { modelUpload } = require("../utils/multer")

const MadelRouter = Router()

// Ommaviy (token shart emas)
MadelRouter.get("/get_all_madels", getAllMadels)
MadelRouter.get("/get_one_madel/:id", getOneMadel)

// Faqat admin/superadmin (token shart)
MadelRouter.post("/add_madel", authorization, modelUpload.array("files", 3), madellarValidationMiddleware, addMadel)
MadelRouter.put("/update_madel/:id", authorization, madellarValidationMiddleware, modelUpload.array("files", 3), updateMadel)
MadelRouter.delete("/delete_madel/:id", authorization, deleteMadel)

module.exports = MadelRouter
 