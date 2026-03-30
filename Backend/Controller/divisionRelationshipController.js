const { Division } = require("../Models/divisionSchema");
const { SisterRequest } = require("../Models/sisterRequestSchema");
const { User } = require("../Models/userSchema");
const mongoose = require("mongoose");
const logger = require("../utils/logger");

/**
 * @route   POST /api/division-admin/sister-request/:toDivisionId
 * @desc    Send sister division request from one division to another
 * @access  Division Admin
 */
const sendSisterRequest = async (req, res) => {
  try {
    const fromDivisionId = req.user.division;
    const { toDivisionId } = req.params;
    const adminId = req.user.id;
    const { notes } = req.body;

    if (fromDivisionId.toString() === toDivisionId.toString()) {
      return res.status(400).json({ success: false, message: "Cannot send sister request to your own division" });
    }

    // Check if divisions exist
    const toDivision = await Division.findById(toDivisionId);
    if (!toDivision) {
       return res.status(404).json({ success: false, message: "Recipient division not found" });
    }

    // Check if already sisters
    const fromDivision = await Division.findById(fromDivisionId);
    if (fromDivision.sisterDivisions.includes(toDivisionId)) {
       return res.status(400).json({ success: false, message: "Divisions are already sisters" });
    }

    // Check for pending request
    const existing = await SisterRequest.findOne({
      fromDivision: fromDivisionId,
      toDivision: toDivisionId,
      status: "pending"
    });

    if (existing) {
      return res.status(400).json({ success: false, message: "A pending request already exists for this division" });
    }

    const request = new SisterRequest({
      fromDivision: fromDivisionId,
      toDivision: toDivisionId,
      requestedBy: adminId,
      notes
    });

    await request.save();

    return res.status(201).json({
      success: true,
      data: request,
      message: `Sister request sent to ${toDivision.name}`
    });

  } catch (error) {
    logger.error("Error in sendSisterRequest:", error);
    return res.status(500).json({ success: false, message: "Server error while sending sister request" });
  }
};

/**
 * @route   GET /api/division-admin/sister-requests/received
 * @desc    Get all sister requests received by the admin's division
 */
const getReceivedSisterRequests = async (req, res) => {
  try {
    const requests = await SisterRequest.find({
      toDivision: req.user.division,
      status: "pending"
    }).populate("fromDivision", "name code numericCode");

    return res.status(200).json({
      success: true,
      data: requests
    });
  } catch (error) {
    logger.error("Error in getReceivedSisterRequests:", error);
    return res.status(500).json({ success: false, message: "Server error while fetching requests" });
  }
};

/**
 * @route   PUT /api/division-admin/sister-request/:requestId/respond
 * @desc    Accept or reject a sister division request
 */
const respondToSisterRequest = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { requestId } = req.params;
        const { decision } = req.body; // 'accepted' or 'rejected'
        const adminId = req.user.id;
        const divisionId = req.user.division;

        const request = await SisterRequest.findOne({
            _id: requestId,
            toDivision: divisionId,
            status: "pending"
        }).session(session);

        if (!request) {
            throw new Error("REQUEST_NOT_FOUND");
        }

        if (decision === "accepted") {
            request.status = "accepted";
            request.handledBy = adminId;

            // Update both divisions
            await Division.findByIdAndUpdate(request.fromDivision, {
                $addToSet: { sisterDivisions: request.toDivision }
            }, { session });

            await Division.findByIdAndUpdate(request.toDivision, {
                $addToSet: { sisterDivisions: request.fromDivision }
            }, { session });

        } else {
            request.status = "rejected";
            request.handledBy = adminId;
        }

        await request.save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({
            success: true,
            message: `Sister request ${decision} successfully`
        });

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        logger.error("Error in respondToSisterRequest:", error);
        return res.status(error.message === "REQUEST_NOT_FOUND" ? 404 : 500).json({ 
            success: false, 
            message: error.message === "REQUEST_NOT_FOUND" ? "Request not found" : "Server error" 
        });
    }
};

/**
 * @route   GET /api/division-admin/division/sisters
 * @desc    Get sister divisions for the logged-in admin's division
 */
const getSisterDivisions = async (req, res) => {
    try {
        const division = await Division.findById(req.user.division).populate("sisterDivisions", "name code numericCode");
        
        return res.status(200).json({
            success: true,
            data: division.sisterDivisions
        });
    } catch (error) {
        logger.error("Error in getSisterDivisions:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

/**
 * @route   GET /api/division-admin/divisions/all
 * @desc    Get all divisions available for partnership
 */
const getAllDivisionsForSisterhood = async (req, res) => {
    try {
        const myDivisionId = req.user.division;
        const divisions = await Division.find({ 
            _id: { $ne: myDivisionId },
            status: "active" 
        }).select("name code numericCode");
        
        return res.status(200).json({
            success: true,
            data: divisions
        });
    } catch (error) {
        logger.error("Error in getAllDivisionsForSisterhood:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

module.exports = {
  sendSisterRequest,
  getReceivedSisterRequests,
  respondToSisterRequest,
  getSisterDivisions,
  getAllDivisionsForSisterhood,
};
