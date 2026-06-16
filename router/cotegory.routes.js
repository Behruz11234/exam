const { Router } = require("express")
const { categoryUpload } = require("../utils/multer")
const {
    getAllCotegoriys,
    addCotegory,
    getOneCotegory,
    updateCotegory,
    deleteCotegory,
    AllUpdeteCotegoriys
} = require("../controller/category.controller")
const cotegoryValidationMiddleware = require("../middleware/cotegory-validation.middleware")
const authorization = require("../middleware/authorization")

const CotegoryRouter = Router()

// Ommaviy (token shart emas)
CotegoryRouter.get("/get_all_cotegorys", getAllCotegoriys)
CotegoryRouter.get("/get_one_cotegory/:id", getOneCotegory)

// Faqat admin/superadmin (token shart)
CotegoryRouter.post("/add_cotegory", authorization, cotegoryValidationMiddleware, categoryUpload.single("file"), addCotegory)
CotegoryRouter.put("/update_cotegory/:id", authorization, cotegoryValidationMiddleware, categoryUpload.single("file"), updateCotegory)
CotegoryRouter.delete("/delete_cotegory/:id", authorization, deleteCotegory)
CotegoryRouter.put("/All_Updete_Cotegoriys", authorization, AllUpdeteCotegoriys)

module.exports = CotegoryRouter
