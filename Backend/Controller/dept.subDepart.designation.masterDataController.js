const { department } = require("../Models/departmentSchema");
const { subDepartment } = require("../Models/subDepartmentSchema");
const { designation } = require("../Models/designationSchema");
const {User} = require("../Models/userSchema");
const logger = require("../utils/logger");

const mongoose = require("mongoose");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

// ===========================
// DEPARTMENT CONTROLLERS
// ===========================

/**
 * Get all departments (including in
 * active)
 * GET /master-admin/get-all-departments
 */
const getAllDepartmentsIncludingInactive = async (req, res) => {
  try {
    const departments = await department
      .find({})
      .select("_id name code description isActive isVisibleToNewJoiner");
    
    return res.status(200).json({ success: true, data: departments });
  } catch (error) {
    console.error("Error fetching all departments:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
      error: error.message,
    });
  }
};

/**
 * Get active departments only
 * GET /master-admin/get-departments
 */
const getAllDepartments = async (req, res) => {
  try {
    const query = { isActive: true };
    if (!req.user || req.query.forJoiner === 'true') {
      query.isVisibleToNewJoiner = true;
    }

    const departments = await department
      .find(query)
      .select("_id name code description isVisibleToNewJoiner");
    
    return res.status(200).json({ success: true, data: departments });
  } catch (error) {
    console.error("Error fetching departments:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
      error: error.message,
    });
  }
};

/**
 * Create a new department
 * POST /master-admin/create-department
 */
const createDepartment = async (req, res) => {
  try {
    const { name, code, description, isVisibleToNewJoiner } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Department name is required",
      });
    }

    // Check if department already exists
    const existingDept = await department.findOne({ 
      name: name.trim() 
    });

    if (existingDept) {
      return res.status(400).json({
        success: false,
        message: "Department with this name already exists",
      });
    }

    // Create new department
    const newDepartment = new department({
      name: name.trim(),
      code: code?.trim() || "",
      description: description?.trim() || "",
      isVisibleToNewJoiner: isVisibleToNewJoiner !== undefined ? isVisibleToNewJoiner : true,
      createdBy: req.user.id,
    });

    await newDepartment.save();

    return res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: newDepartment,
    });
  } catch (error) {
    console.error("Error creating department:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create department",
      error: error.message,
    });
  }
};

/**
 * Update an existing department
 * PUT /master-admin/update-department/:id
 */
const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, isActive, isVisibleToNewJoiner } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    // Find department
    const dept = await department.findById(id);
    if (!dept) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    // Check for duplicate name if name is being updated
    if (name && name.trim() !== dept.name) {
      const existingDept = await department.findOne({ 
        name: name.trim(),
        _id: { $ne: id }
      });

      if (existingDept) {
        return res.status(400).json({
          success: false,
          message: "Department with this name already exists",
        });
      }
    }

    // Update fields
    if (name) dept.name = name.trim();
    if (code !== undefined) dept.code = code.trim();
    if (description !== undefined) dept.description = description.trim();
    if (isActive !== undefined) dept.isActive = isActive;
    if (isVisibleToNewJoiner !== undefined) dept.isVisibleToNewJoiner = isVisibleToNewJoiner;

    await dept.save();

    return res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: dept,
    });
  } catch (error) {
    console.error("Error updating department:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update department",
      error: error.message,
    });
  }
};

/**
 * Delete a department permanently
 * DELETE /master-admin/delete-department/:id
 */
/**
 * Delete a department permanently with cascading delete
 * DELETE /master-admin/delete-department/:id
 */


const deleteDepartment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    const dept = await department.findById(id);
    if (!dept) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    // ------------------------------------------------------------
    // 1️⃣ CHECK IF ANY USER IS ASSIGNED TO THIS DEPARTMENT
    // ------------------------------------------------------------
    const assignedUsers = await User.countDocuments({ department: id });

    if (assignedUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department "${dept.name}" because ${assignedUsers} user(s) are assigned to it.`,
      });
    }

    // ------------------------------------------------------------
    // 2️⃣ FIND ALL SUBDEPARTMENTS
    // ------------------------------------------------------------
    const subDepts = await subDepartment.find({ departmentID: id });
    const subDeptIds = subDepts.map(sd => sd._id);

    // ------------------------------------------------------------
    // 3️⃣ DELETE ALL DESIGNATIONS UNDER THESE SUBDEPARTMENTS
    // ------------------------------------------------------------
    await designation.deleteMany(
      { SubDepartmentID: { $in: subDeptIds } },
      { session }
    );

    // ------------------------------------------------------------
    // 4️⃣ DELETE SUBDEPARTMENTS
    // ------------------------------------------------------------
    await subDepartment.deleteMany(
      { departmentID: id },
      { session }
    );

    // ------------------------------------------------------------
    // 5️⃣ DELETE DEPARTMENT
    // ------------------------------------------------------------
    await department.findByIdAndDelete(id, { session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Department and all related SubDepartments & Designations deleted successfully",
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      success: false,
      message: "Failed to delete department",
      error: error.message,
    });
  }
};


// ===========================
// SUBDEPARTMENT CONTROLLERS
// ===========================

/**
 * Get subdepartments by department
 * GET /master-admin/get-subdepartments/:departmentId
 */
const getSubDepartmentsByDept = async (req, res) => {
  try {
    const { departmentId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    const query = { departmentID: departmentId, isActive: true };
    if (!req.user || req.query.forJoiner === 'true') {
      query.isVisibleToNewJoiner = true;
    }

    const subDepartments = await subDepartment
      .find(query)
      .populate("departmentID", "name code")
      .select("_id name code departmentID isVisibleToNewJoiner");
    
    return res.status(200).json({ success: true, data: subDepartments });
  } catch (error) {
    console.error("Error fetching subdepartments:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subdepartments",
      error: error.message,
    });
  }
};

/**
 * Create a new subdepartment
 * POST /master-admin/create-subdepartment
 */
const createSubDepartment = async (req, res) => {
  try {
    const { name, code, description, departmentId, isVisibleToNewJoiner } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "SubDepartment name is required",
      });
    }

    if (!departmentId) {
      return res.status(400).json({
        success: false,
        message: "Department ID is required",
      });
    }

    // Validate departmentId
    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    // Check if department exists
    const dept = await department.findById(departmentId);
    if (!dept) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    // Create new subdepartment
    const newSubDept = new subDepartment({
      name: name.trim(),
      code: code?.trim() || "",
      description: description?.trim() || "",
      departmentID: departmentId,
      isVisibleToNewJoiner: isVisibleToNewJoiner !== undefined ? isVisibleToNewJoiner : true,
      createdBy: req.user.id,
    });

    await newSubDept.save();

    // Populate department info
    await newSubDept.populate("departmentID", "name code");

    return res.status(201).json({
      success: true,
      message: "SubDepartment created successfully",
      data: newSubDept,
    });
  } catch (error) {
    console.error("Error creating subdepartment:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create subdepartment",
      error: error.message,
    });
  }
};

// ------------------------------------------------------------
// GET ACTIVE SUBDEPARTMENTS (for dropdowns)
// ------------------------------------------------------------
const getAllSubDepartments = async (req, res) => {
  try {
    const query = { isActive: true };
    if (!req.user || req.query.forJoiner === 'true') {
      query.isVisibleToNewJoiner = true;
    }

    const subDepartments = await subDepartment.find(query)
      .populate("departmentID", "name");

    return res.status(200).json({
      success: true,
      data: subDepartments,
    });
  } catch (error) {
    logger.error("Error fetching active subdepartments:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching subdepartments",
    });
  }
};

// ------------------------------------------------------------
// GET ALL SUBDEPARTMENTS (for Manage UI)
// ------------------------------------------------------------
const getAllSubDepartmentsManage = async (req, res) => {
  try {
    const subDepartments = await subDepartment.find()
      .populate("departmentID", "name");

    return res.status(200).json({
      success: true,
      data: subDepartments,
    });
  } catch (error) {
    logger.error("Error fetching all subdepartments:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching all subdepartments",
    });
  }
};

// ------------------------------------------------------------
// UPDATE SUBDEPARTMENT
// Supports:
// - name update
// - department update
// - isActive toggle
// ------------------------------------------------------------
const updateSubDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = await subDepartment.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "SubDepartment not found",
      });
    }

    logger.info("SubDepartment updated", { id });

    return res.status(200).json({
      success: true,
      message: "SubDepartment updated successfully",
      subDepartment: updated,
    });
  } catch (error) {
    logger.error("Error updating subdepartment:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating subdepartment",
    });
  }
};

// ------------------------------------------------------------
// DELETE SUBDEPARTMENT with CASCADE DELETE OF DESIGNATIONS
// ------------------------------------------------------------
const deleteSubDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const subDept = await subDepartment.findById(id);
    if (!subDept) {
      return res.status(404).json({
        success: false,
        message: "SubDepartment not found",
      });
    }

    // Cascade delete all designations under this subdepartment
    await Designation.deleteMany({ SubDepartmentID: id });

    // Delete subdepartment
    await subDepartment.findByIdAndDelete(id);

    logger.info("SubDepartment deleted", { id });

    return res.status(200).json({
      success: true,
      message: "SubDepartment and related designations deleted successfully",
    });
  } catch (error) {
    logger.error("Error deleting subdepartment:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting subdepartment",
    });
  }
};


// ===========================
// DESIGNATION CONTROLLERS
// ===========================

/**
 * Create a new designation
 * POST /master-admin/create-designation
 */
const createDesignation = async (req, res) => {
  try {
    const { name, code, description, subDepartmentId, isVisibleToNewJoiner } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Designation name is required",
      });
    }

    // Validate subDepartmentId if provided
    if (subDepartmentId) {
      if (!mongoose.Types.ObjectId.isValid(subDepartmentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subdepartment ID",
        });
      }

      const subDept = await subDepartment.findById(subDepartmentId);
      if (!subDept) {
        return res.status(404).json({
          success: false,
          message: "SubDepartment not found",
        });
      }
    }

    // Create new designation
    const newDesignation = new designation({
      name: name.trim(),
      code: code?.trim() || "",
      description: description?.trim() || "",
      SubDepartmentID: subDepartmentId || null,
      isVisibleToNewJoiner: isVisibleToNewJoiner !== undefined ? isVisibleToNewJoiner : true,
      createdBy: req.user.id,
    });

    await newDesignation.save();

    // Populate if SubDepartmentID exists
    if (newDesignation.SubDepartmentID) {
      await newDesignation.populate("SubDepartmentID", "name code");
    }

    return res.status(201).json({
      success: true,
      message: "Designation created successfully",
      data: newDesignation,
    });
  } catch (error) {
    console.error("Error creating designation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create designation",
      error: error.message,
    });
  }
};

/**
 * Update/Reassign an existing designation
 * PUT /master-admin/update-designation/:id
 */
const updateDesignation = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, subDepartmentId, isActive, isVisibleToNewJoiner } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid designation ID",
      });
    }

    // Find designation
    const desig = await designation.findById(id);
    if (!desig) {
      return res.status(404).json({
        success: false,
        message: "Designation not found",
      });
    }

    // Validate subDepartmentId if provided (can be null to unassign)
    if (subDepartmentId !== undefined && subDepartmentId !== null) {
      if (!mongoose.Types.ObjectId.isValid(subDepartmentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subdepartment ID",
        });
      }

      const subDept = await subDepartment.findById(subDepartmentId);
      if (!subDept) {
        return res.status(404).json({
          success: false,
          message: "SubDepartment not found",
        });
      }
    }

    // Update fields
    if (name) desig.name = name.trim();
    if (code !== undefined) desig.code = code.trim();
    if (description !== undefined) desig.description = description.trim();
    if (subDepartmentId !== undefined) {
      desig.SubDepartmentID = subDepartmentId;
    }
    if (isActive !== undefined) desig.isActive = isActive;
    if (isVisibleToNewJoiner !== undefined) desig.isVisibleToNewJoiner = isVisibleToNewJoiner;

    await desig.save();

    // Populate if SubDepartmentID exists
    if (desig.SubDepartmentID) {
      await desig.populate("SubDepartmentID", "name code");
    }

    return res.status(200).json({
      success: true,
      message: "Designation updated successfully",
      data: desig,
    });
  } catch (error) {
    console.error("Error updating designation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update designation",
      error: error.message,
    });
  }
};

/**
 * Get all designations (including inactive)
 * GET /master-admin/get-all-designations
 */
const getAllDesignationsIncludingInactive = async (req, res) => {
  try {
    const designations = await designation
      .find({})
      .populate("SubDepartmentID", "name code")
      .select("_id name code SubDepartmentID isActive isVisibleToNewJoiner");
    
    return res.status(200).json({
      success: true,
      data: designations,
    });
  } catch (error) {
    console.error("Error fetching all designations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch designations",
      error: error.message,
    });
  }
};

/**
 * Get all active designations
 * GET /master-admin/get-designations
 */
const getAllDesignations = async (req, res) => {
  try {
    const query = { isActive: true };
    if (!req.user || req.query.forJoiner === 'true') {
      query.isVisibleToNewJoiner = true;
    }

    const designations = await designation
      .find(query)
      .populate("SubDepartmentID", "name code")
      .select("_id name code SubDepartmentID isVisibleToNewJoiner");
    
    return res.status(200).json({
      success: true,
      data: designations,
    });
  } catch (error) {
    console.error("Error fetching designations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch designations",
      error: error.message,
    });
  }
};

/**
 * Get designations by subdepartment
 * GET /master-admin/get-designations/:subDeptId
 */
const getDesignationsBySubDept = async (req, res) => {
  try {
    const { subDeptId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(subDeptId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subdepartment ID",
      });
    }

    const query = { 
      SubDepartmentID: subDeptId, 
      isActive: true 
    };
    if (!req.user || req.query.forJoiner === 'true') {
      query.isVisibleToNewJoiner = true;
    }

    const designations = await designation
      .find(query)
      .populate("SubDepartmentID", "name code")
      .select("_id name code SubDepartmentID isVisibleToNewJoiner");
    
    return res.status(200).json({
      success: true,
      data: designations,
    });
  } catch (error) {
    console.error("Error fetching designations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch designations",
      error: error.message,
    });
  }
};

/**
 * Delete a designation permanently
 * DELETE /master-admin/delete-designation/:id
 */
const deleteDesignation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid designation ID",
      });
    }

    const desig = await designation.findById(id).lean();
    if (!desig) {
      return res.status(404).json({
        success: false,
        message: "Designation not found",
      });
    }

    // Check if any user has this designation
    const assignedUsers = await User.countDocuments({ designation: id });

    if (assignedUsers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete designation "${desig.name}". It is assigned to ${assignedUsers} user(s).`,
      });
    }

    await designation.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Designation deleted successfully",
    });

  } catch (error) {
    console.error("Error deleting designation:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete designation",
      error: error.message,
    });
  }
};


// PUT /update-profile-photo
const updateProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No profile photo uploaded",
      });
    }

    // Upload to Cloudinary using your existing helper
    const result = await uploadToCloudinary(req.file.buffer);
    // Update the user's avatar with the Cloudinary URL
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: result.secure_url },
      { new: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Error updating profile photo:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating profile photo",
    });
  }
};

// ===========================
// USER ASSIGNMENT CONTROLLERS
// ===========================

/**
 * Get users who are assigned a department, subdepartment, or designation
 * GET /master-admin/get-department-assignments
 */
const getDepartmentAssignments = async (req, res) => {
  try {
    const users = await User.find({ role: "Member" })
    .select("_id name email phone sfaId role isActive department subDepartment designation")
    .populate("department", "name code")
    .populate("subDepartment", "name code")
    .populate("designation", "name code")
    .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching assignments:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching assignments",
      error: error.message,
    });
  }
};

/**
 * Remove department, subdepartment, and designation from a user
 * PUT /master-admin/remove-department-assignment/:userId
 */
const removeDepartmentAssignment = async (req, res) => {
  try {
    const { userId } = req.params;
    const { type } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (type === "department") {
      user.department = undefined;
      // also clear dependents
      user.subDepartment = undefined;
      user.designation = undefined;
    } else if (type === "subDepartment") {
      user.subDepartment = undefined;
      // also clear dependents
      user.designation = undefined;
    } else if (type === "designation") {
      user.designation = undefined;
    } else {
      // Clear all
      user.department = undefined;
      user.subDepartment = undefined;
      user.designation = undefined;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Assignments removed successfully",
    });
  } catch (error) {
    console.error("Error removing assignment:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while removing assignment",
      error: error.message,
    });
  }
};


module.exports = {
  getAllDepartmentsIncludingInactive,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getSubDepartmentsByDept,
  createSubDepartment,
  updateSubDepartment,
  getAllSubDepartments,
  getAllSubDepartmentsManage,
  deleteSubDepartment,
  createDesignation,
  updateDesignation,
  getAllDesignationsIncludingInactive,
  getAllDesignations,
  getDesignationsBySubDept,
  deleteDesignation,
  updateProfilePhoto,
  getDepartmentAssignments,
  removeDepartmentAssignment,
}; 