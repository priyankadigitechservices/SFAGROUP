const { User } = require("../Models/userSchema");
const { Division } = require("../Models/divisionSchema");
const { hq } = require("../Models/headquarterSchema");
const { Zone } = require("../Models/zoneSchema");
const { Form } = require("../Models/Forms");

/**
 * POST /change-password
 * Allow Master Admin to change their own password
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    const bcrypt = require("bcrypt");

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    // Validate new password strength
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long",
      });
    }

    // Fetch user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Check if new password is same as current
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear refresh token (force logout)
    user.password = hashedPassword;
    user.refreshToken = null;
    await user.save();

    console.log(`✅ Password changed successfully for Master Admin ${userId}`);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again with your new password.",
    });

  } catch (error) {
    console.error("Error in changePassword:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while changing password",
    });
  }
};

/**
 * GET /get-all-members
 * Fetch all members across all divisions for Master Admin
 */
const getAllMembers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", division, zone, hq: hqId, designation } = req.query;
    
    const matchQuery = { role: "Member" };

    if (search) {
      matchQuery.$or = [
        { name: { $regex: search, $options: "i" } },
        { sfaId: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    if (division) matchQuery.division = new mongoose.Types.ObjectId(division);
    if (zone) matchQuery.railway_zone = new mongoose.Types.ObjectId(zone);
    if (hqId) matchQuery.hq = new mongoose.Types.ObjectId(hqId);
    if (designation) matchQuery.designation = new mongoose.Types.ObjectId(designation);

    const pipeline = [
      { $match: matchQuery },
      {
        $lookup: {
          from: "forms",
          localField: "_id",
          foreignField: "userId",
          as: "form"
        }
      },
      {
        $addFields: {
          form: { $arrayElemAt: ["$form", 0] } // Get the first (active) form
        }
      },
      {
        $lookup: { from: "railway_zones", localField: "railway_zone", foreignField: "_id", as: "zoneInfo" }
      },
      {
        $lookup: { from: "divisions", localField: "division", foreignField: "_id", as: "divisionInfo" }
      },
      {
        $lookup: { from: "hqs", localField: "hq", foreignField: "_id", as: "hqInfo" }
      },
      {
        $lookup: { from: "designations", localField: "designation", foreignField: "_id", as: "designationInfo" }
      },
      { $unwind: { path: "$zoneInfo", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$divisionInfo", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$hqInfo", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "memberassignments",
          localField: "_id",
          foreignField: "member",
          as: "assignment"
        }
      },
      {
        $addFields: {
          assignment: { $arrayElemAt: ["$assignment", 0] }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "assignment.coordinator",
          foreignField: "_id",
          as: "coordinatorInfo"
        }
      },
      { $unwind: { path: "$coordinatorInfo", preserveNullAndEmptyArrays: true } },
      { $sort: { createdAt: -1 } },
      { $skip: (parseInt(page) - 1) * parseInt(limit) },
      { $limit: parseInt(limit) },
      {
        $project: {
          _id: 1,
          name: 1,
          email: 1,
          phone: 1,
          dob: 1,
          sfaId: 1,
          isActive: 1,
          membershipStatus: 1,
          zoneName: "$zoneInfo.name",
          divisionName: "$divisionInfo.name",
          hqName: "$hqInfo.name",
          designationName: "$designationInfo.name",
          cmsId: "$form.formData.cmsId",
          hrmsId: "$form.formData.hrmsId",
          pfNumber: "$form.formData.pfNumber",
          bloodGroup: "$form.formData.bloodGroup",
          fatherName: "$form.formData.fatherName",
          whatsappNumber: "$form.formData.whatsappNumber",
          joiningDate: "$form.joiningDate",
          nominees: "$form.formData.nominees",
          coordinatorName: "$coordinatorInfo.name",
        }
      }
    ];

    const members = await User.aggregate(pipeline);
    const count = await User.countDocuments(matchQuery);

    return res.status(200).json({
      success: true,
      data: members,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      totalMembers: count
    });
  } catch (error) {
    console.error("Error in getAllMembers:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching members",
    });
  }
};

/**
 * GET /get-dashboard-stats
 * Fetch system-wide stats for Master Admin Dashboard
 */
const getDashboardStats = async (req, res) => {
  try {
    const totalMembers = await User.countDocuments({ role: "Member" });
    const totalDivisions = await Division.countDocuments({});
    const totalHQs = await hq.countDocuments({});
    const totalZones = await Zone.countDocuments({});

    const applicationStats = await Form.aggregate([
      {
        $group: {
          _id: "$formStatus",
          count: { $sum: 1 }
        }
      }
    ]);

    const statsMap = {
      pending: 0,
      approved: 0,
      rejected: 0,
      withdrawn: 0
    };

    applicationStats.forEach(stat => {
      if (statsMap.hasOwnProperty(stat._id)) {
        statsMap[stat._id] = stat.count;
      }
    });

    const totalApplications = statsMap.pending + statsMap.approved + statsMap.rejected + statsMap.withdrawn;

    return res.status(200).json({
      success: true,
      totalMembers,
      totalDivisions,
      totalLobbies: totalHQs, 
      totalZones,
      totalApplications,
      pending: statsMap.pending,
      approved: statsMap.approved,
      rejected: statsMap.rejected,
      withdrawn: statsMap.withdrawn,
      total: totalApplications || 1 // Avoid division by zero in progress bars
    });
  } catch (error) {
    console.error("Error in getDashboardStats:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard stats",
    });
  }
};

module.exports = {
  changePassword,
  getAllMembers,
  getDashboardStats
};
