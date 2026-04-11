const express = require("express");
const masterAdminRoute = express.Router();
// const {
//   getZones,
//   createZone,
//   updateZoneStatus,
//   deleteZone,
//   getDivisions,
//   createDivision,
//   updateDivisionStatus,
//   deleteDivision,
//   getHqs,
//   createHQ,
//   updateHQStatus,
//   deleteHQ,
//   updateZoneName,
//   updateHQDetails,
// } = require("../Controller/masterAdminController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  verifyMasterAdmin,
} = require("../Middleware/verifyMasterAdminMiddleware");
const { 
  changePassword, 
  getAllMembers, 
  getDashboardStats, 
  getAdminStaff, 
  updateStaffRole, 
  getMasterRecentApplications, 
  initiateManualCollection, 
  getPastMembers,
  getAllActiveCollections,
  overrideCollection,
  sendEmergencyBroadcast,
  updateStructuralStatus,
  getMembershipConfig,
  updateMembershipConfig
} = require("../Controller/masterAdminController");
const { getAidConfig, updateAidConfig } = require("../Controller/configController");

const {
  getAllDepartmentsIncludingInactive,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getSubDepartmentsByDept,
  createSubDepartment,
  updateSubDepartment,
  createDesignation,
  updateDesignation,
  getAllDesignationsIncludingInactive,
  getAllDesignations,
  getDesignationsBySubDept,
  deleteDesignation,
  getAllSubDepartments,
  getAllSubDepartmentsManage,
  deleteSubDepartment,
  updateProfilePhoto,
  getDepartmentAssignments,
  removeDepartmentAssignment,
} = require("../Controller/dept.subDepart.designation.masterDataController");

const {
  getAllZonesIncludingInactive,
  getAllZones,
  createZone: createZoneNew,
  updateZone: updateZoneNew,
  deleteZone: deleteZoneNew,
  getAllDivisionsIncludingInactive,
  getAllDivisions,
  getDivisionsByZone,
  createDivision: createDivisionNew,
  updateDivision: updateDivisionNew,
  deleteDivision: deleteDivisionNew,
  getAllHQsIncludingInactive,
  getAllHQs,
  getHQsByDivision,
  createHQ: createHQNew,
  updateHQ: updateHQNew,
  deleteHQ: deleteHQNew,

} = require("../Controller/zoneDivisionHQ.masterDataController");
const { upload } = require("../Middleware/upload");


// masterAdminRoute.get(
//   "/get-zones",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   getZones
// );
// masterAdminRoute.post(
//   "/create-zone",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   createZone
// );
// masterAdminRoute.patch(
//   "/update-zone/:id",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   updateZoneName
// );
// masterAdminRoute.patch(
//   "/update-zone/:id/status",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   updateZoneStatus
// );
// masterAdminRoute.delete(
//   "/delete-zone/:id",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   deleteZone
// );

// masterAdminRoute.get(
//   "/get-divisions",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   getDivisions
// );
// masterAdminRoute.post(
//   "/create-division",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   createDivision
// );
// masterAdminRoute.patch(
//   "/update-division/:id/status",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   updateDivisionStatus
// );
// masterAdminRoute.delete(
//   "/delete-division/:id",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   deleteDivision
// );

// masterAdminRoute.get(
//   "/get-hqs",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   getHqs
// );
// masterAdminRoute.post(
//   "/create-hq",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   createHQ
// );
// masterAdminRoute.put(
//   "/update-hq/:id",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   updateHQDetails
// );
// masterAdminRoute.patch(
//   "/update-hq/:id/status",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   updateHQStatus
// );
// masterAdminRoute.delete(
//   "/delete-hq/:id",
//   verifyAccessToken,
//   verifyMasterAdmin,
//   deleteHQ
// );

// ===========================
// NEW ZONE MANAGEMENT ROUTES
// ===========================

// Get all zones (including inactive)
masterAdminRoute.get(
  "/get-all-zones-new",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllZonesIncludingInactive
);

// Get active zones
masterAdminRoute.get(
  "/get-zones-new",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllZones
);

// Create zone
masterAdminRoute.post(
  "/create-zone-new",
  verifyAccessToken,
  verifyMasterAdmin,
  createZoneNew
);

// Update zone
masterAdminRoute.put(
  "/update-zone-new/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateZoneNew
);

// Delete zone (cascading)
masterAdminRoute.delete(
  "/delete-zone-new/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteZoneNew
);

// ===========================
// NEW DIVISION MANAGEMENT ROUTES
// ===========================

// Get all divisions (including inactive)
masterAdminRoute.get(
  "/get-all-divisions-new",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllDivisionsIncludingInactive
);

// Get active divisions
masterAdminRoute.get(
  "/get-divisions-new",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllDivisions
);

// Get divisions by zone
masterAdminRoute.get(
  "/get-divisions-new/:zoneId",
  verifyAccessToken,
  verifyMasterAdmin,
  getDivisionsByZone
);

// Create division
masterAdminRoute.post(
  "/create-division-new",
  verifyAccessToken,
  verifyMasterAdmin,
  createDivisionNew
);

// Update division
masterAdminRoute.put(
  "/update-division-new/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateDivisionNew
);

// Delete division (cascading)
masterAdminRoute.delete(
  "/delete-division-new/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteDivisionNew
);

// ===========================
// NEW HQ MANAGEMENT ROUTES
// ===========================

// Get all HQs (including inactive)
masterAdminRoute.get(
  "/get-all-hqs-new",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllHQsIncludingInactive
);

// Get active HQs
masterAdminRoute.get(
  "/get-hqs-new",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllHQs
);

// Get HQs by division
masterAdminRoute.get(
  "/get-hqs-new/:divisionId",
  verifyAccessToken,
  verifyMasterAdmin,
  getHQsByDivision
);

// Create HQ
masterAdminRoute.post(
  "/create-hq-new",
  verifyAccessToken,
  verifyMasterAdmin,
  createHQNew
);

// Update HQ
masterAdminRoute.put(
  "/update-hq-new/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateHQNew
);

// Delete HQ
masterAdminRoute.delete(
  "/delete-hq-new/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteHQNew
);

// ===========================
// DEPARTMENT ROUTES
// ===========================

// Get all departments (including inactive)
masterAdminRoute.get(
  "/get-all-departments",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllDepartmentsIncludingInactive
);

// Get all departments
masterAdminRoute.get(
  "/get-departments",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllDepartments
);

masterAdminRoute.post(
  "/create-department",
  verifyAccessToken,
  verifyMasterAdmin,
  createDepartment
);
masterAdminRoute.put(
  "/update-department/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateDepartment
);
masterAdminRoute.delete(
  "/delete-department/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteDepartment
);

// ===========================
// SUBDEPARTMENT ROUTES
// ===========================

masterAdminRoute.post(
  "/create-subdepartment",
  verifyAccessToken,
  verifyMasterAdmin,
  createSubDepartment
);

// --------------------------------------------
// FETCH ALL ACTIVE SUBDEPARTMENTS (for dropdown)
// --------------------------------------------
masterAdminRoute.get(
  "/get-subdepartments",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllSubDepartments
);

// --------------------------------------------
// FETCH ALL SUBDEPARTMENTS INCLUDING INACTIVE
// (for Manage Page)
// --------------------------------------------
masterAdminRoute.get(
  "/get-all-subdepartments",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllSubDepartmentsManage
);

// --------------------------------------------
// UPDATE SUBDEPARTMENT (name, dept, status, etc.)
// --------------------------------------------
masterAdminRoute.put(
  "/update-subdepartment/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateSubDepartment
);

// --------------------------------------------
// DELETE SUBDEPARTMENT + CASCADE DELETE DESIGNATIONS
// --------------------------------------------
masterAdminRoute.delete(
  "/delete-subdepartment/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteSubDepartment
);

// Get subdepartments by department
masterAdminRoute.get(
  "/get-subdepartments/:departmentId",
  verifyAccessToken,
  verifyMasterAdmin,
  getSubDepartmentsByDept
);


masterAdminRoute.post(
  "/create-designation",
  verifyAccessToken,
  verifyMasterAdmin,
  createDesignation
);
masterAdminRoute.put(
  "/update-designation/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateDesignation
);

// Get all designations (including inactive)
masterAdminRoute.get(
  "/get-all-designations",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllDesignationsIncludingInactive
);

masterAdminRoute.get(
  "/get-designations",
  verifyAccessToken,
  verifyMasterAdmin,
  getAllDesignations
);
masterAdminRoute.get(
  "/get-designations/:subDeptId",
  verifyAccessToken,
  verifyMasterAdmin,
  getDesignationsBySubDept
);
masterAdminRoute.delete(
  "/delete-designation/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteDesignation
);

// ===========================
// ASSIGNMENT MANAGEMENT ROUTES
// ===========================
masterAdminRoute.get(
  "/get-department-assignments",
  verifyAccessToken,
  verifyMasterAdmin,
  getDepartmentAssignments
);

masterAdminRoute.put(
  "/remove-department-assignment/:userId",
  verifyAccessToken,
  verifyMasterAdmin,
  removeDepartmentAssignment
);

masterAdminRoute.put("/update-profile-photo", verifyAccessToken, verifyMasterAdmin, upload.single('profilePhoto'), updateProfilePhoto);
masterAdminRoute.get("/get-dashboard-stats", verifyAccessToken, verifyMasterAdmin, getDashboardStats);
masterAdminRoute.get("/get-all-members", verifyAccessToken, verifyMasterAdmin, getAllMembers);
masterAdminRoute.get("/get-admin-staff", verifyAccessToken, verifyMasterAdmin, getAdminStaff);
masterAdminRoute.get("/get-recent-applications", verifyAccessToken, verifyMasterAdmin, getMasterRecentApplications);
masterAdminRoute.post("/update-staff-role", verifyAccessToken, verifyMasterAdmin, updateStaffRole);
masterAdminRoute.post("/change-password", verifyAccessToken, verifyMasterAdmin, changePassword);
masterAdminRoute.post("/initiate-manual-collection", verifyAccessToken, verifyMasterAdmin, initiateManualCollection);
masterAdminRoute.get("/get-past-members", verifyAccessToken, verifyMasterAdmin, getPastMembers);

// Global Aid Config
masterAdminRoute.get("/aid-config", verifyAccessToken, verifyMasterAdmin, getAidConfig);
masterAdminRoute.put("/aid-config", verifyAccessToken, verifyMasterAdmin, updateAidConfig);

// Emergency Control routes
masterAdminRoute.get("/get-all-active-collections", verifyAccessToken, verifyMasterAdmin, getAllActiveCollections);
masterAdminRoute.post("/override-collection/:collectionId", verifyAccessToken, verifyMasterAdmin, overrideCollection);
masterAdminRoute.post("/send-emergency-broadcast", verifyAccessToken, verifyMasterAdmin, sendEmergencyBroadcast);
masterAdminRoute.post("/update-structural-status", verifyAccessToken, verifyMasterAdmin, updateStructuralStatus);

// Membership Joining Rules
masterAdminRoute.get("/membership-config", verifyAccessToken, verifyMasterAdmin, getMembershipConfig);
masterAdminRoute.put("/membership-config", verifyAccessToken, verifyMasterAdmin, updateMembershipConfig);

module.exports = masterAdminRoute;
