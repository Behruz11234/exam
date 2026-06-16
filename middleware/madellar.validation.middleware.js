const CustomErrorHandler = require("../utils/custom-error-handler")
const { MadellarValidator } = require("../validator/modellar.validation")

module.exports = function(req, res, next) {
    try {
        console.log("DEBUG req.body:", req.body)
        console.log("DEBUG req.files:", req.files)
        const {error} = MadellarValidator(req.body)

        if (error) {
            throw CustomErrorHandler.BadRequest(error.message)
        }

        next() 
    } catch (error) {
        next(error)
    }
}