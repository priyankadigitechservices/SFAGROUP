const express = require("express");
const router = express.Router();
const {
  getRawPaymentRecords,
  getAvailableMonths
} = require("../Controller/rawPaymentController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");

router.get("/records", verifyAccessToken, getRawPaymentRecords);
router.get("/months", verifyAccessToken, getAvailableMonths);

module.exports = router;
