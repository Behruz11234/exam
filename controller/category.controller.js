const AuthSchema = require("../schema/auth.schema");
const CotegoriyaSchema = require("../schema/cotegoriya.schema");
const MadellarSchema = require("../schema/modellar.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");
const logger = require("../utils/logger");

// Ommaviy - token shart emas
const getAllCotegoriys = async (req, res, next) => {
    try {
        const Cotegoriy = await CotegoriyaSchema.find();
        res.status(200).json(Cotegoriy);
    } catch (error) {
        next(error);
    }
};

// Ommaviy - token shart emas, id bo'yicha shu kategoriya modellari
const getOneCotegory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const Cotegory = await MadellarSchema.find({ cotegory_id: id });
        if (!Cotegory) throw CustomErrorHandler.NotFound("Cotegory not found");
        res.status(200).json(Cotegory);
    } catch (error) {
        next(error);
    }
};

// Admin - token kerak
const addCotegory = async (req, res, next) => {
    try {
        const { Companiy } = req.body;
        const access_id = req.user.id;
        const user = await AuthSchema.findById(access_id);
        if (!user) throw CustomErrorHandler.NotFound("user not found");

        await CotegoriyaSchema.create({
            Companiy,
            img_url: req.file ? req.file.filename : null,
            oner_id: user._id,
        });

        logger.info(`Yangi kategoriya qo'shildi: ${Companiy}`);
        res.status(201).json({ message: "Added new Cotegory" });
    } catch (error) {
        next(error);
    }
};

// Admin - token kerak
const updateCotegory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { Companiy } = req.body;
        const Cotegory = await CotegoriyaSchema.findById(id);
        if (!Cotegory) throw CustomErrorHandler.NotFound("Cotegory not found");

        const user = await AuthSchema.findById(req.user.id);
        if (!user) throw CustomErrorHandler.NotFound("user not found");

        if (req.user.role === "admin") {
            if (`${Cotegory.oner_id}` !== `${user._id}`) {
                throw CustomErrorHandler.Forbidden("This category is not yours");
            }
        }

        await CotegoriyaSchema.findByIdAndUpdate(id, {
            Companiy,
            img_url: req.file ? req.file.filename : Cotegory.img_url,
            oner_id: user._id,
        });

        res.status(201).json({ message: "Cotegory updated" });
    } catch (error) {
        next(error);
    }
};

// Admin - token kerak
const deleteCotegory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const Cotegory = await CotegoriyaSchema.findById(id);
        if (!Cotegory) throw CustomErrorHandler.NotFound("Cotegory not found");

        const user = await AuthSchema.findById(req.user.id);
        if (req.user.role === "admin") {
            if (`${Cotegory.oner_id}` !== `${user._id}`) {
                throw CustomErrorHandler.Forbidden("This category is not yours");
            }
        }

        await CotegoriyaSchema.findByIdAndDelete(id);
        res.status(200).json({ message: "Cotegory deleted" });
    } catch (error) {
        next(error);
    }
};

const AllUpdeteCotegoriys = async (req, res, next) => {
    try {
        const Cotegoriy = await CotegoriyaSchema.find();
        const user = await AuthSchema.findById(req.user.id);
        if (!user._id) throw CustomErrorHandler.NotFound("user not found");

        for (let i = 0; i < Cotegoriy.length; i++) {
            if (!["LADA", "CHEVROLET"].includes(Cotegoriy[i].Companiy)) {
                await CotegoriyaSchema.findByIdAndUpdate(Cotegoriy[i]._id, { oner_id: user._id });
            }
        }

        res.status(200).json(Cotegoriy);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllCotegoriys,
    addCotegory,
    getOneCotegory,
    updateCotegory,
    deleteCotegory,
    AllUpdeteCotegoriys,
};
