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
  getLobbies,
  createLobby,
  updateLobbyStatus,
  deleteLobby,
  updateZoneName,
  updateLobbyDetails,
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
  "/get-lobbies",
  verifyAccessToken,
  verifyMasterAdmin,
  getLobbies
);
masterAdminRoute.post(
  "/create-lobby",
  verifyAccessToken,
  verifyMasterAdmin,
  createLobby
);
masterAdminRoute.put(
  "/update-lobby/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  updateLobbyDetails
);
masterAdminRoute.patch(
  "/update-lobby/:id/status",
  verifyAccessToken,
  verifyMasterAdmin,
  updateLobbyStatus
);
masterAdminRoute.delete(
  "/delete-lobby/:id",
  verifyAccessToken,
  verifyMasterAdmin,
  deleteLobby
);

module.exports = masterAdminRoute;
