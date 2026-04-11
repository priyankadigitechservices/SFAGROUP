const GlobalConfig = require("../Models/globalConfigSchema");
const logger = require("../utils/logger");

/**
 * @route   GET /api/master-admin/aid-config
 * @desc    Get the current aid recruitment configuration (Manual vs Form)
 * @access  Master Admin
 */
const getAidConfig = async (req, res) => {
    try {
        let config = await GlobalConfig.findOne({ configType: "aid_recruitment" });
        if (!config) {
            config = await GlobalConfig.create({ mode: "manual", configType: "aid_recruitment" });
        }
        return res.status(200).json({ success: true, mode: config.mode });
    } catch (error) {
        logger.error("Error in getAidConfig:", error);
        return res.status(500).json({ message: "Server error while fetching config" });
    }
};

/**
 * @route   PUT /api/master-admin/aid-config
 * @desc    Update the current aid recruitment mode
 * @access  Master Admin
 */
const updateAidConfig = async (req, res) => {
    try {
        const { mode } = req.body;
        if (!["manual", "member_form"].includes(mode)) {
            return res.status(400).json({ message: "Invalid mode selection." });
        }

        let config = await GlobalConfig.findOne({ configType: "aid_recruitment" });
        if (!config) {
            config = new GlobalConfig({ configType: "aid_recruitment" });
        }

        config.mode = mode;
        config.updatedBy = req.user.id;
        config.updatedAt = new Date();
        await config.save();

        logger.info(`Aid Recruitment Mode updated to ${mode} by Master Admin ${req.user.id}`);
        return res.status(200).json({ success: true, message: `System mode updated to ${mode.replace("_", " ")}`, mode: config.mode });
    } catch (error) {
        logger.error("Error in updateAidConfig:", error);
        return res.status(500).json({ message: "Server error while updating config" });
    }
}

module.exports = {
    getAidConfig,
    updateAidConfig
};
