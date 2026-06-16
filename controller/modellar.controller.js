const AuthSchema = require("../schema/auth.schema");
const CotegoriyaSchema = require("../schema/cotegoriya.schema");
const MadellarSchema = require("../schema/modellar.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");
const logger = require("../utils/logger");

const getAllMadels = async (req, res, next) => {
    try {
        const Madel = await MadellarSchema.find();
        res.status(200).json(Madel);
    } catch (error) {
        next(error);
    }
};

const addMadel = async (req, res, next) => {
    try {
        const {
            nomi, color, gearbook,
            description, tanirovka,
            year, distance, narx, cotegory_id,
        } = req.body;

        const access_id = req.user.id;
        const user = await AuthSchema.findById(access_id);

        if (!user) {
            throw CustomErrorHandler.NotFound("user not found");
        }

        const cotegory = await CotegoriyaSchema.findOne({
            Companiy: cotegory_id.toUpperCase(),
        });

        if (!cotegory) {
            throw CustomErrorHandler.NotFound("Bu categorya toyifasi topilmadi");
        }

        // Rasmlar multer tomonidan nomlanadi:
        // files[0] -> nomi-ichki-timestamp.ext
        // files[1] -> nomi-tashqi-timestamp.ext
        // files[2] -> nomi-madel_rasmi-timestamp.ext
        if (!req.files || req.files.length < 3) {
            throw CustomErrorHandler.BadRequest("3 ta rasm yuklash shart: ichki, tashqi, madel rasmi");
        }

        await MadellarSchema.create({
            nomi,
            color,
            gearbook,
            rasm_ichki:   req.files[0].filename,
            rasm_tashqi:  req.files[1].filename,
            madel_rasmi:  req.files[2].filename,
            description,
            tanirovka,
            year,
            distance,
            narx,
            oner_id:      user._id,
            cotegory_id:  cotegory._id,
        });

        res.status(201).json({ message: "Added new Madel" });
    } catch (error) {
        next(error);
    }
};

const getOneMadel = async (req, res, next) => {
    try {
        const { id } = req.params;
        const Madel = await MadellarSchema.findById(id);

        if (!Madel) {
            throw CustomErrorHandler.NotFound("Madel not found");
        }

        res.status(200).json(Madel);
    } catch (error) {
        next(error);
    }
};

const updateMadel = async (req, res, next) => {
    try {
        const { id } = req.params;
        const {
            nomi, color, gearbook,
            description, tanirovka,
            year, distance, narx, cotegory_id,
        } = req.body;

        const Madel = await MadellarSchema.findById(id);
        if (!Madel) {
            throw CustomErrorHandler.NotFound("Madel not found");
        }

        const access_id = req.user.id;
        const user = await AuthSchema.findById(access_id);
        if (!user) {
            throw CustomErrorHandler.NotFound("user not found");
        }

        const cotegory = await CotegoriyaSchema.findOne({
            Companiy: cotegory_id.toUpperCase(),
        });
        if (!cotegory) {
            throw CustomErrorHandler.NotFound("Bu categorya toyifasi topilmadi");
        }

        if (req.user.role === "admin") {
            if (`${Madel.oner_id}` !== `${user._id}`) {
                logger.warn(`Bu sizga tegishli model emas: So'ralgan ID - ${id}`, {
                    metadata: { url: req.originalUrl, id: req.user.id },
                });
                throw CustomErrorHandler.NotFound("This Madel is not yours");
            }
        }

        // Yangi rasm yuklangan bo'lsa yangilash, aks holda eski rasm qolsin
        const rasm_ichki  = req.files && req.files[0] ? req.files[0].filename : Madel.rasm_ichki;
        const rasm_tashqi = req.files && req.files[1] ? req.files[1].filename : Madel.rasm_tashqi;
        const madel_rasmi = req.files && req.files[2] ? req.files[2].filename : Madel.madel_rasmi;

        await MadellarSchema.findByIdAndUpdate(id, {
            nomi, color, gearbook,
            rasm_ichki, rasm_tashqi, madel_rasmi,
            description, tanirovka,
            year, distance, narx,
            oner_id:     user._id,
            cotegory_id: cotegory._id,
        });

        res.status(201).json({ message: "Madel updated" });
    } catch (error) {
        next(error);
    }
};

const deleteMadel = async (req, res, next) => {
    try {
        const { id } = req.params;
        const Madel = await MadellarSchema.findById(id);

        if (!Madel) {
            throw CustomErrorHandler.NotFound("Madel not found");
        }

        const user = await AuthSchema.findById(req.user.id);

        if (req.user.role === "admin") {
            if (`${Madel.oner_id}` !== `${user._id}`) {
                logger.warn(`Bu sizga tegishli model emas: So'ralgan ID - ${id}`, {
                    metadata: { url: req.originalUrl, id: req.user.id },
                });
                throw CustomErrorHandler.NotFound("This Madel is not yours");
            }
        }

        await MadellarSchema.findByIdAndDelete(id);
        res.status(200).json({ message: "Madel deleted" });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllMadels,
    addMadel,
    getOneMadel,
    updateMadel,
    deleteMadel,
};
