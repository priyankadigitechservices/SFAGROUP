const CollectionCycle = require("../Models/collectionCycleSchema");
const { User } = require("../Models/userSchema");
const mongoose = require("mongoose");
const logger = require("../utils/logger");

/**
 * @route   POST /api/division-admin/collection-cycle
 * @desc    Set/Update the monthly collection windows for a division
 * @access  Division Admin
 */
const setCollectionCycle = async (req, res) => {
  try {
    const { 
      divisionId, 
      month, 
      year, 
      applicationWindow, 
      verificationWindow, 
      initiationWindow 
    } = req.body;

    const adminId = req.user.id;

    // Check if cycle already exists
    let cycle = await CollectionCycle.findOne({ divisionId, month, year });

    if (cycle) {
      // Update existing
      cycle.applicationWindow = applicationWindow;
      cycle.verificationWindow = verificationWindow;
      cycle.initiationWindow = initiationWindow;
      cycle.updatedBy = adminId;
      await cycle.save();
      
      logger.info(`Collection cycle updated for division ${divisionId} (${month}/${year})`);
      return res.status(200).json({ success: true, message: "Collection cycle updated successfully", data: cycle });
    } else {
      // Create new
      cycle = new CollectionCycle({
        divisionId,
        month,
        year,
        applicationWindow,
        verificationWindow,
        initiationWindow,
        createdBy: adminId
      });
      await cycle.save();

      logger.info(`New collection cycle created for division ${divisionId} (${month}/${year})`);
      return res.status(201).json({ success: true, message: "Collection cycle set successfully", data: cycle });
    }

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "A cycle for this month and year already exists." });
    }
    logger.error("Error in setCollectionCycle:", error);
    return res.status(500).json({ success: false, message: "Server error while setting cycle" });
  }
};

/**
 * @route   GET /api/division-admin/collection-cycle/:divisionId
 * @desc    Get the cycles for a division
 * @access  Division Admin / HQ Admin
 */
const getCollectionCycles = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { year } = req.query;

    let query = { divisionId };
    if (year) query.year = parseInt(year);

    const cycles = await CollectionCycle.find(query).sort({ year: -1, month: -1 });

    return res.status(200).json({ success: true, data: cycles });
  } catch (error) {
    logger.error("Error in getCollectionCycles:", error);
    return res.status(500).json({ success: false, message: "Server error while fetching cycles" });
  }
};

/**
 * @route   GET /api/public/collection-cycle/current
 * @desc    Get current active cycle windows for user's division
 * @access  Authenticated Member
 */
const getCurrentCycle = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.division) {
      return res.status(404).json({ success: false, message: "User division context not found" });
    }

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const cycle = await CollectionCycle.findOne({ 
      divisionId: user.division, 
      month, 
      year,
      isActive: true 
    });

    return res.status(200).json({ success: true, data: cycle });
  } catch (error) {
    logger.error("Error in getCurrentCycle:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  setCollectionCycle,
  getCollectionCycles,
  getCurrentCycle
};
