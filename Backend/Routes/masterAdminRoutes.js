const express = require("express");
const masterAdminRoute = express.Router();
const {
  getZones,
  createZone,
  updateZoneStatus,
  deleteZone,
  getDivisions,
  createDivision,
  updateDivisionStatus,
  deleteDivision,
  getHqs,
  createHQ,
  updateHQStatus,
  deleteHQ,
  updateZoneName,
  updateHQDetails,
} = require("../Controller/masterAdminController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  verifyMasterAdmin,
} = require("../Middleware/verifyMasterAdminMiddleware");

masterAdminRoute.get(
  "/get-zones",
  verifyAccessToken,
  verifyMasterAdmin,
  getZones
);
masterAdminRoute.post(
  "/create-zone",
  verifyAccessToken,
  verifyMasterAdmin,
  createZone
);
masterAdminRoute.patch(
  "/update-zone/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateZoneName
);
masterAdminRoute.patch(
  "/update-zone/:id/status",
  verifyAccessToken,
  verifyMasterAdmin,
  updateZoneStatus
);
masterAdminRoute.delete(
  "/delete-zone/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteZone
);

masterAdminRoute.get(
  "/get-divisions",
  verifyAccessToken,
  verifyMasterAdmin,
  getDivisions
);
masterAdminRoute.post(
  "/create-division",
  verifyAccessToken,
  verifyMasterAdmin,
  createDivision
);
masterAdminRoute.patch(
  "/update-division/:id/status",
  verifyAccessToken,
  verifyMasterAdmin,
  updateDivisionStatus
);
masterAdminRoute.delete(
  "/delete-division/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteDivision
);

masterAdminRoute.get(
  "/get-hqs",
  verifyAccessToken,
  verifyMasterAdmin,
  getHqs
);
masterAdminRoute.post(
  "/create-hq",
  verifyAccessToken,
  verifyMasterAdmin,
  createHQ
);
masterAdminRoute.put(
  "/update-hq/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateHQDetails
);
masterAdminRoute.patch(
  "/update-hq/:id/status",
  verifyAccessToken,
  verifyMasterAdmin,
  updateHQStatus
);
masterAdminRoute.delete(
  "/delete-hq/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteHQ
);

module.exports = masterAdminRoute;
