const express = require("express");
const router = express.Router();
const multer = require("multer");
const {
  submitTransferRequest,
  getUserTransferRequests,
  getAllPendingTransferRequests,
  getAllTransferRequests,
  approveTransferRequest,
  rejectTransferRequest,
} = require("../Controller/transferRequestController");
const { verifyAccessToken } = require("../Middleware/verifyAccessToken");

// Configure multer for file upload (memory storage)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and PDF files are allowed"));
    }
  },
});

// Member routes
router.post(
  "/transfer-request",
  verifyAccessToken,
  upload.single("proof"),
  submitTransferRequest
);

router.get(
  "/transfer-requests",
  verifyAccessToken,
  getUserTransferRequests
);

// Admin routes
router.get(
  "/admin/transfer-requests/pending",
  verifyAccessToken,
  getAllPendingTransferRequests
);

router.get(
  "/admin/transfer-requests",
  verifyAccessToken,
  getAllTransferRequests
);

router.put(
  "/admin/transfer-request/:requestId/approve",
  verifyAccessToken,
  approveTransferRequest
);

router.put(
  "/admin/transfer-request/:requestId/reject",
  verifyAccessToken,
  rejectTransferRequest
);

module.exports = router;
