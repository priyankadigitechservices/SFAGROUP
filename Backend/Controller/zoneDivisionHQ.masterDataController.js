const { Zone } = require("../Models/zoneSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { User } = require("../Models/userSchema");
const ActivityLog = require("../Models/activityLogSchema");
const logger = require("../utils/logger");
const mongoose = require("mongoose");

// ===========================
// ZONE CONTROLLERS
// ===========================

/**
 * Get all zones (including inactive)
 * GET /master-admin/get-all-zones
 */
const getAllZonesIncludingInactive = async (req, res) => {
  try {
    const zones = await Zone
      .find({})
      .select("_id name code description isActive");
    
    return res.status(200).json({ success: true, data: zones });
  } catch (error) {
    console.error("Error fetching all zones:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch zones",
      error: error.message,
    });
  }
};

/**
 * Get active zones only
 * GET /master-admin/get-zones
 */
const getAllZones = async (req, res) => {
  try {
    const zones = await Zone
      .find({ isActive: true })
      .select("_id name code description");
    
    return res.status(200).json({ success: true, data: zones });
  } catch (error) {
    console.error("Error fetching zones:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch zones",
      error: error.message,
    });
  }
};

/**
 * Create a new Zone
 * POST /master-admin/create-zone
 */
const createZone = async (req, res) => {
  try {
    const { name, code, description } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Zone name is required",
      });
    }

    // Check if zone already exists
    const existingZone = await Zone.findOne({ 
      name: name.trim() 
    });

    if (existingZone) {
      return res.status(400).json({
        success: false,
        message: "Zone with this name already exists",
      });
    }

    // Create new Zone
    const newZone = new Zone({
      name: name.trim(),
      code: code?.trim() || "",
      description: description?.trim() || "",
      createdBy: req.user.id,
    });

    await newZone.save();

    return res.status(201).json({
      success: true,
      message: "Zone created successfully",
      data: newZone,
    });
  } catch (error) {
    console.error("Error creating zone:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create zone",
      error: error.message,
    });
  }
};

/**
 * Update an existing zone
 * PUT /master-admin/update-zone/:id
 */
const updateZone = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, isActive } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid zone ID",
      });
    }

    // Find zone
    const zoneDoc = await Zone.findById(id);
    if (!zoneDoc) {
      return res.status(404).json({
        success: false,
        message: "Zone not found",
      });
    }

    // Check for duplicate name if name is being updated
    if (name && name.trim() !== zoneDoc.name) {
      const existingZone = await Zone.findOne({ 
        name: name.trim(),
        _id: { $ne: id }
      });

      if (existingZone) {
        return res.status(400).json({
          success: false,
          message: "Zone with this name already exists",
        });
      }
    }

    // Update fields
    if (name) zoneDoc.name = name.trim();
    if (code !== undefined) zoneDoc.code = code.trim();
    if (description !== undefined) zoneDoc.description = description.trim();
    if (isActive !== undefined) zoneDoc.isActive = isActive;

    await zoneDoc.save();

    // Activity logging
    if (isActive !== undefined) {
      await ActivityLog.create({
        user: req.user.id,
        role: req.user.currentRole || "Master Admin",
        action: `ZONE_${isActive ? 'ACTIVATED' : 'DEACTIVATED'}`,
        description: `Zone "${zoneDoc.name}" was ${isActive ? 'activated' : 'deactivated'} by Master Admin.`,
        endpoint: req.originalUrl,
        ipAddress: req.ip
      });
    } else {
      await ActivityLog.create({
        user: req.user.id,
        role: req.user.currentRole || "Master Admin",
        action: 'ZONE_UPDATED',
        description: `Zone "${zoneDoc.name}" details were updated by Master Admin.`,
        endpoint: req.originalUrl,
        ipAddress: req.ip
      });
    }

    return res.status(200).json({
      success: true,
      message: "Zone updated successfully",
      data: zoneDoc,
    });
  } catch (error) {
    console.error("Error updating zone:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update zone",
      error: error.message,
    });
  }
};

/**
 * Delete a zone permanently with cascading delete
 * DELETE /master-admin/delete-zone/:id
 * Cascades: Zone → Divisions → HQs
 */
const deleteZone = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid zone ID",
      });
    }

    const zoneDoc = await Zone.findById(id);
    if (!zoneDoc) {
      return res.status(404).json({
        success: false,
        message: "Zone not found",
      });
    }

    // ------------------------------------------------------------
    // 1️⃣ BLOCK IF ANY USER DIRECTLY ASSIGNED TO THIS ZONE
    // ------------------------------------------------------------
    const zoneUsers = await User.countDocuments({ railway_zone: id });

    if (zoneUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete zone "${zoneDoc.name}" because ${zoneUsers} user(s) are assigned to it.`,
      });
    }

    // ------------------------------------------------------------
    // 2️⃣ FETCH ALL DIVISIONS UNDER THIS ZONE
    // ------------------------------------------------------------
    const divisions = await Division.find({ zone: id }).select("_id name");
    const divisionIds = divisions.map(d => d._id);

    // ------------------------------------------------------------
    // 3️⃣ BLOCK IF ANY USER IS ASSIGNED TO THESE DIVISIONS
    // ------------------------------------------------------------
    const divisionUsers = await User.countDocuments({ division: { $in: divisionIds } });

    if (divisionUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete zone "${zoneDoc.name}" because ${divisionUsers} user(s) are assigned to its divisions.`,
      });
    }

    // ------------------------------------------------------------
    // 4️⃣ FETCH HQs UNDER THESE DIVISIONS
    // ------------------------------------------------------------
    const hqList = await HQ.find({ division: { $in: divisionIds } }).select("_id name");
    const hqIds = hqList.map(h => h._id);

    // BLOCK if any HQ has users assigned
    const hqUsers = await User.countDocuments({ hq: { $in: hqIds } });

    if (hqUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete zone "${zoneDoc.name}" because ${hqUsers} user(s) are assigned to its HQ(s).`,
      });
    }

    // ------------------------------------------------------------
    // 5️⃣ SAFE TO DELETE — CASCADE DELETE HQ, DIVISIONS, ZONE
    // ------------------------------------------------------------
    await HQ.deleteMany({ division: { $in: divisionIds } }, { session });

    await Division.deleteMany({ zone: id }, { session });

    await Zone.findByIdAndDelete(id, { session });

    await session.commitTransaction();
    session.endSession();

    logger.info(`Zone ${id} and all related Divisions & HQs deleted.`);

    return res.status(200).json({
      success: true,
      message: "Zone and all related Divisions & HQs deleted successfully",
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    logger.error("Zone cascade deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete zone",
      error: error.message,
    });
  }
};

// ===========================
// DIVISION CONTROLLERS
// ===========================

/**
 * Get all divisions (including inactive)
 * GET /master-admin/get-all-divisions
 */
const getAllDivisionsIncludingInactive = async (req, res) => {
  try {
    const divisions = await Division
      .find({})
      .populate("zone", "name code")
      .select("_id name code description zone isActive");
    
    return res.status(200).json({ success: true, data: divisions });
  } catch (error) {
    console.error("Error fetching all divisions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch divisions",
      error: error.message,
    });
  }
};

/**
 * Get active divisions only
 * GET /master-admin/get-divisions
 */
const getAllDivisions = async (req, res) => {
  try {
    const divisions = await Division
      .find({ isActive: true })
      .populate("zone", "name code")
      .select("_id name code description zone");
    
    return res.status(200).json({ success: true, data: divisions });
  } catch (error) {
    console.error("Error fetching divisions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch divisions",
      error: error.message,
    });
  }
};

/**
 * Get divisions by zone
 * GET /master-admin/get-divisions/:zoneId
 */
const getDivisionsByZone = async (req, res) => {
  try {
    const { zoneId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(zoneId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid zone ID",
      });
    }

    const divisions = await Division
      .find({ zone: zoneId, isActive: true })
      .populate("zone", "name code")
      .select("_id name code zone");
    
    return res.status(200).json({ success: true, data: divisions });
  } catch (error) {
    console.error("Error fetching divisions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch divisions",
      error: error.message,
    });
  }
};

/**
 * Create a new Division
 * POST /master-admin/create-division
 */
const createDivision = async (req, res) => {
  try {
    const { name, code, description, zoneId } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Division name is required",
      });
    }

    if (!zoneId) {
      return res.status(400).json({
        success: false,
        message: "Zone ID is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(zoneId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid zone ID",
      });
    }

    const zoneDoc = await Zone.findById(zoneId);
    if (!zoneDoc) {
      return res.status(404).json({
        success: false,
        message: "Zone not found",
      });
    }

    // FIXED FIELD NAME → zone (not zoneID)
    const newDivision = new Division({
      name: name.trim(),
      code: code?.trim() || "",
      description: description?.trim() || "",
      zone: zoneId,     // ✔ Correct field for your schema
      createdBy: req.user.id,
    });

    await newDivision.save();

    // FIXED populate field
    await newDivision.populate("zone", "name code");

    return res.status(201).json({
      success: true,
      message: "Division created successfully",
      data: newDivision,
    });

  } catch (error) {
    console.error("Error creating division:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create division",
      error: error.message,
    });
  }
};


/**
 * Update an existing division
 * PUT /master-admin/update-division/:id
 */
const updateDivision = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, zoneId, isActive } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid division ID",
      });
    }

    // Find division
    const divisionDoc = await Division.findById(id);
    if (!divisionDoc) {
      return res.status(404).json({
        success: false,
        message: "Division not found",
      });
    }

    // Validate zoneId if provided
    if (zoneId) {
      if (!mongoose.Types.ObjectId.isValid(zoneId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid zone ID",
        });
      }

      const zoneDoc = await Zone.findById(zoneId);
      if (!zoneDoc) {
        return res.status(404).json({
          success: false,
          message: "Zone not found",
        });
      }
    }

    // Update fields
    if (name) divisionDoc.name = name.trim();
    if (code !== undefined) divisionDoc.code = code.trim();
    if (description !== undefined) divisionDoc.description = description.trim();
    if (zoneId) divisionDoc.zone = zoneId;
    if (isActive !== undefined) divisionDoc.isActive = isActive;

    await divisionDoc.save();
    await divisionDoc.populate("zone", "name code");

    // Activity logging
    if (isActive !== undefined) {
      await ActivityLog.create({
        user: req.user.id,
        role: req.user.currentRole || "Master Admin",
        action: `DIVISION_${isActive ? 'ACTIVATED' : 'DEACTIVATED'}`,
        description: `Division "${divisionDoc.name}" was ${isActive ? 'activated' : 'deactivated'} by Master Admin.`,
        endpoint: req.originalUrl,
        ipAddress: req.ip
      });
    } else {
      await ActivityLog.create({
        user: req.user.id,
        role: req.user.currentRole || "Master Admin",
        action: 'DIVISION_UPDATED',
        description: `Division "${divisionDoc.name}" details were updated by Master Admin.`,
        endpoint: req.originalUrl,
        ipAddress: req.ip
      });
    }

    return res.status(200).json({
      success: true,
      message: "Division updated successfully",
      data: divisionDoc,
    });
  } catch (error) {
    console.error("Error updating division:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update division",
      error: error.message,
    });
  }
};

/**
 * Delete a division permanently with cascading delete
 * DELETE /master-admin/delete-division/:id
 * Cascades: Division → HQs
 */
const deleteDivision = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid division ID",
      });
    }

    // Fetch division
    const divisionDoc = await Division.findById(id);
    if (!divisionDoc) {
      return res.status(404).json({
        success: false,
        message: "Division not found",
      });
    }

    // ------------------------------------------------------------
    // 1️⃣ BLOCK IF ANY USER IS ASSIGNED TO THIS DIVISION
    // ------------------------------------------------------------
    const assignedUsers = await User.countDocuments({ division: id });

    if (assignedUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete division "${divisionDoc.name}" because ${assignedUsers} user(s) are assigned to it.`,
      });
    }

    // ------------------------------------------------------------
    // 2️⃣ CHECK ALL HQs UNDER THIS DIVISION
    // ------------------------------------------------------------
    const hqList = await HQ.find({ division: id }).select("_id name");

    // Check if any HQ has users assigned
    const hqIds = hqList.map(h => h._id);

    const assignedHQUsers = await User.countDocuments({ hq: { $in: hqIds } });

    if (assignedHQUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete division "${divisionDoc.name}" because ${assignedHQUsers} user(s) are assigned to its HQ(s).`,
      });
    }

    // ------------------------------------------------------------
    // 3️⃣ SAFE TO DELETE → DELETE HQs
    // ------------------------------------------------------------
    await HQ.deleteMany({ division: id }, { session });

    // ------------------------------------------------------------
    // 4️⃣ DELETE DIVISION
    // ------------------------------------------------------------
    await Division.findByIdAndDelete(id, { session });

    await session.commitTransaction();
    session.endSession();

    logger.info(`Division ${id} and all related HQs deleted.`);

    return res.status(200).json({
      success: true,
      message: "Division and all related HQs deleted successfully",
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    logger.error("Division cascade deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete division",
      error: error.message,
    });
  }
};


// ===========================
// HQ CONTROLLERS
// ===========================

/**
 * Get all HQs (including inactive)
 * GET /master-admin/get-all-hqs
 */
const getAllHQsIncludingInactive = async (req, res) => {
  try {
    const hqs = await HQ
      .find({})
      .populate("division", "name code zone")
      .select("_id name code description division isActive");
    
    return res.status(200).json({ success: true, data: hqs });
  } catch (error) {
    console.error("Error fetching all HQs:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch HQs",
      error: error.message,
    });
  }
};

/**
 * Get active HQs only
 * GET /master-admin/get-hqs
 */
const getAllHQs = async (req, res) => {
  try {
    const hqs = await HQ
      .find({ isActive: true })
      .populate("division", "name code zone")
      .select("_id name code description division");
    
    return res.status(200).json({ success: true, data: hqs });
  } catch (error) {
    console.error("Error fetching HQs:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch HQs",
      error: error.message,
    });
  }
};

/**
 * Get HQs by division
 * GET /master-admin/get-hqs/:divisionId
 */
const getHQsByDivision = async (req, res) => {
  try {
    const { divisionId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(divisionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid division ID",
      });
    }

    const hqs = await HQ
      .find({ division: divisionId, isActive: true })
      .populate("division", "name code zone")
      .select("_id name code division");
    
    return res.status(200).json({ success: true, data: hqs });
  } catch (error) {
    console.error("Error fetching HQs:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch HQs",
      error: error.message,
    });
  }
};

/**
 * Create a new HQ
 * POST /master-admin/create-hq
 */
const createHQ = async (req, res) => {
  try {
    const { name, code, description, divisionId } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "HQ name is required",
      });
    }

    if (!divisionId) {
      return res.status(400).json({
        success: false,
        message: "Division ID is required",
      });
    }

    // Validate divisionId
    if (!mongoose.Types.ObjectId.isValid(divisionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid division ID",
      });
    }

    // Check if division exists
    const divisionDoc = await Division.findById(divisionId);
    if (!divisionDoc) {
      return res.status(404).json({
        success: false,
        message: "Division not found",
      });
    }

    // Create new HQ
    const newHQ = new HQ({
      name: name.trim(),
      code: code?.trim() || "",
      description: description?.trim() || "",
      division: divisionId,
      createdBy: req.user.id,
    });

    await newHQ.save();

    // Populate division info
    await newHQ.populate("division", "name code");

    return res.status(201).json({
      success: true,
      message: "HQ created successfully",
      data: newHQ,
    });
  } catch (error) {
    console.error("Error creating HQ:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create HQ",
      error: error.message,
    });
  }
};

/**
 * Update an existing HQ
 * PUT /master-admin/update-hq/:id
 */
const updateHQ = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, divisionId, isActive } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid HQ ID",
      });
    }

    // Find HQ
    const hqDoc = await HQ.findById(id);
    if (!hqDoc) {
      return res.status(404).json({
        success: false,
        message: "HQ not found",
      });
    }

    // Validate divisionId if provided
    if (divisionId) {
      if (!mongoose.Types.ObjectId.isValid(divisionId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid division ID",
        });
      }

      const divisionDoc = await Division.findById(divisionId);
      if (!divisionDoc) {
        return res.status(404).json({
          success: false,
          message: "Division not found",
        });
      }
    }

    // Update fields
    if (name) hqDoc.name = name.trim();
    if (code !== undefined) hqDoc.code = code.trim();
    if (description !== undefined) hqDoc.description = description.trim();
    if (divisionId) hqDoc.division = divisionId;
    if (isActive !== undefined) hqDoc.isActive = isActive;

    await hqDoc.save();
    await hqDoc.populate("division", "name code");

    // Activity logging
    if (isActive !== undefined) {
      await ActivityLog.create({
        user: req.user.id,
        role: req.user.currentRole || "Master Admin",
        action: `HQ_${isActive ? 'ACTIVATED' : 'DEACTIVATED'}`,
        description: `HQ/Lobby "${hqDoc.name}" was ${isActive ? 'activated' : 'deactivated'} by Master Admin.`,
        endpoint: req.originalUrl,
        ipAddress: req.ip
      });
    } else {
      await ActivityLog.create({
        user: req.user.id,
        role: req.user.currentRole || "Master Admin",
        action: 'HQ_UPDATED',
        description: `HQ/Lobby "${hqDoc.name}" details were updated by Master Admin.`,
        endpoint: req.originalUrl,
        ipAddress: req.ip
      });
    }

    return res.status(200).json({
      success: true,
      message: "HQ updated successfully",
      data: hqDoc,
    });
  } catch (error) {
    console.error("Error updating HQ:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update HQ",
      error: error.message,
    });
  }
};

/**
 * Delete an HQ permanently
 * DELETE /master-admin/delete-hq/:id
 */
const deleteHQ = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid HQ ID",
      });
    }

    // Fetch HQ first (not deleting yet)
    const hqDoc = await HQ.findById(id);
    if (!hqDoc) {
      return res.status(404).json({
        success: false,
        message: "HQ not found",
      });
    }

    // ------------------------------------------------------------
    // 1️⃣ CHECK IF ANY USER IS ASSIGNED TO THIS HQ
    // ------------------------------------------------------------
    const assignedUsers = await User.countDocuments({ hq: id });

    if (assignedUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete HQ "${hqDoc.name}" because ${assignedUsers} user(s) are assigned to it.`,
      });
    }

    // ------------------------------------------------------------
    // 2️⃣ SAFE TO DELETE — NO USERS ASSIGNED
    // ------------------------------------------------------------
    await HQ.findByIdAndDelete(id);

    logger.info(`HQ ${id} deleted.`);

    return res.status(200).json({
      success: true,
      message: "HQ deleted successfully",
    });

  } catch (error) {
    console.error("Error deleting HQ:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete HQ",
      error: error.message,
    });
  }
};


module.exports = {
  // Zone controllers
  getAllZonesIncludingInactive,
  getAllZones,
  createZone,
  updateZone,
  deleteZone,
  // Division controllers
  getAllDivisionsIncludingInactive,
  getAllDivisions,
  getDivisionsByZone,
  createDivision,
  updateDivision,
  deleteDivision,
  // HQ controllers
  getAllHQsIncludingInactive,
  getAllHQs,
  getHQsByDivision,
  createHQ,
  updateHQ,
  deleteHQ,
};
