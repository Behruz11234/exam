const Joi = require("joi")

exports.CotegoriyaValidator = function(data) {
    try {
        const schema = Joi.object({
            Companiy: Joi.string().trim().pattern(new RegExp('^[a-zA-Z ]{2,200}$')).required(),
            // img_url body'dan kelmaydi - multer orqali req.file sifatida keladi
            img_url: Joi.string().trim().min(2).optional(),
        })
        return schema.validate(data)
    } catch (error) {
        return { error: { message: error.message } }
    }
}
