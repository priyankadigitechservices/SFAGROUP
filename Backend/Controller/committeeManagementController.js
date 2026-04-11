const { User } = require("../Models/userSchema");
const logger = require("../utils/logger");

/**
 * @route   GET /api/division-admin/division-users
 * @desc    Get all users in the division admin's division
 * @access  Division Admin
 */
const getDivisionUsers = async (req, res) => {
  try {
    const divisionId = req.user.division;

    if (!divisionId) {
      return res.status(400).json({ success: false, message: "Division not found for admin" });
    }

    const users = await User.find({ 
      division: divisionId,
      membershipStatus: "Active" 
    })
      .select("name email cmsId hrmsId sfaId phoneNumber roles designation")
      .populate("designation", "name")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      data: users
    });

  } catch (error) {
    logger.error("Error in getDivisionUsers:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching users"
    });
  }
};

/**
 * @route   GET /api/division-admin/committee-members
 * @desc    Get all committee members in the division
 * @access  Division Admin
 */
const getCommitteeMembers = async (req, res) => {
  try {
    const divisionId = req.user.division;

    if (!divisionId) {
      return res.status(400).json({ success: false, message: "Division not found for admin" });
    }

    const committeeMembers = await User.find({ 
      division: divisionId,
      role: "General Committee Member",
      isActive: true
    })
      .select("name email sfaId phoneNumber role designation")
      .populate("designation", "name")
      .sort({ name: 1 });
    return res.status(200).json({
      success: true,
      data: committeeMembers
    });

  } catch (error) {
    logger.error("Error in getCommitteeMembers:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching committee members"
    });
  }
};

/**
 * @route   POST /api/division-admin/assign-committee-member/:userId
 * @desc    Assign Committee Member role to a user
 * @access  Division Admin
 */
const assignCommitteeMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const divisionId = req.user.division;

    if (!divisionId) {
      return res.status(400).json({ success: false, message: "Division not found for admin" });
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Verify user is in the same division
    if (user.division.toString() !== divisionId.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "Cannot assign role to user from different division" 
      });
    }
    // Check if user already has the role
    if (user.role.includes("General Committee Member")) {
      return res.status(400).json({ 
        success: false, 
        message: "User already has Committee Member role" 
      });
    }

    // Add Committee Member role
    user.role.push("General Committee Member");
    await user.save();

    logger.info(`Committee Member role assigned to user ${userId} by admin ${req.user.id}`);

    return res.status(200).json({
      success: true,
      message: "Committee Member role assigned successfully",
      data: user
    });

  } catch (error) {
    logger.error("Error in assignCommitteeMember:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while assigning role"
    });
  }
};

/**
 * @route   DELETE /api/division-admin/remove-committee-member/:userId
 * @desc    Remove Committee Member role from a user
 * @access  Division Admin
 */
const removeCommitteeMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const divisionId = req.user.division;

    if (!divisionId) {
      return res.status(400).json({ success: false, message: "Division not found for admin" });
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Verify user is in the same division
    if (user.division.toString() !== divisionId.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "Cannot modify user from different division" 
      });
    }

    // Check if user has the role
    if (!user.role.includes("General Committee Member")) {
      return res.status(400).json({ 
        success: false, 
        message: "User does not have Committee Member role" 
      });
    }

    // Remove Committee Member role
    user.role = user.role.filter(role => role !== "General Committee Member");
    await user.save();

    logger.info(`Committee Member role removed from user ${userId} by admin ${req.user.id}`);

    return res.status(200).json({
      success: true,
      message: "Committee Member role removed successfully",
      data: user
    });

  } catch (error) {
    logger.error("Error in removeCommitteeMember:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while removing role"
    });
  }
};

module.exports = {
  getDivisionUsers,
  getCommitteeMembers,
  assignCommitteeMember,
  removeCommitteeMember
};
