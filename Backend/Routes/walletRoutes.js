const express = require("express");
const walletRouter = express.Router();
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { verifyLobbyAdmin } = require("../Middleware/verifyLobbyAdmin");
const { verifyMasterAdmin } = require("../Middleware/verifyMasterAdminMiddleware");
const { upload } = require("../Middleware/upload");

const {
  recordDeposit,
  applyCollectionDeduction,
  getMyWallet,
  getMemberCoordinatorsHistory,
  getCoordinatorWallet,
  adminGetMemberWallet,
  adminGetAllMemberWallets,
  adminGetAllCoordinatorWallets,
  adminAdjustment,
  initiateHQTransferSettlement,
  uploadTransferProof,
  approveHQTransferSettlement,
  rejectHQTransferSettlement,
  getAllHQTransferSettlements,
  reverseTransaction,
  coordinatorTransferToBank,
  adminWalletStats,
  coordinatorGetMemberWallet,
  updateCoordinatorPaymentDetails,
  submitManualPaymentProof,
  getCoordinatorPendingManualPayments,
  verifyManualPaymentProof,
  getCoordinatorManualPaymentHistory,
  toggleMemberAutoDeduct,
  deductFromMemberWallet,
  adminGetManualPaymentHistory,
  getCoordinatorMonthlyReport,
  getCoordinatorYearlyReport,
  getCoordinatorDashboardStats,
  sendNotificationToAssignedMembers,
  getHQAdminMonthlyReport,
  getHQAdminYearlyReport,
  getHQAdminMemberReport,
  getDivisionAdminMonthlyReport,
  getDivisionAdminYearlyReport
} = require("../Controller/walletController");

const {
  coordinatorReviewRequest,
  getCoordinatorFinancialRequests
} = require("../Controller/financialRequestController");

// ─────────────────────────────────────────────
// MIDDLEWARE: verifies Collection Admin or HQ Admin role
// ─────────────────────────────────────────────
function verifyCoordinatorOrAdmin(req, res, next) {
  const role = req.user?.currentRole;
  const allowed = ["Collection Admin", "HQ Admin", "Division Admin", "Master Admin"];
  if (!role || !allowed.includes(role)) {
    return res.status(403).json({ message: "Access denied: Coordinator or Admin only." });
  }
  next();
}

function verifyAdminAny(req, res, next) {
  const role = req.user?.currentRole;
  const allowed = ["HQ Admin", "Division Admin", "Master Admin"];
  if (!role || !allowed.includes(role)) {
    return res.status(403).json({ message: "Access denied: Admin only." });
  }
  next();
}

// ═══════════════════════════════════════════════════════════
// MEMBER ROUTES
// ═══════════════════════════════════════════════════════════

// 📥 View own wallet & transactions
walletRouter.get(
  "/my-wallet",
  verifyAccessToken,
  getMyWallet
);

// 👤 View previous & current coordinators history
walletRouter.get(
  "/my-coordinators",
  verifyAccessToken,
  getMemberCoordinatorsHistory
);

// 🔄 Toggle auto-deduction preference
walletRouter.post(
  "/toggle-auto-deduct",
  verifyAccessToken,
  toggleMemberAutoDeduct
);

// ═══════════════════════════════════════════════════════════
// COORDINATOR ROUTES (Collection Admin)
// ═══════════════════════════════════════════════════════════

// 💰 Record a deposit for a member
walletRouter.post(
  "/deposit",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  recordDeposit
);

// 🏦 View coordinator's own wallet dashboard
walletRouter.get(
  "/coordinator-wallet",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  getCoordinatorWallet
);

// 👁️ View specific assigned member's wallet history
walletRouter.get(
  "/coordinator/member/:memberId",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  coordinatorGetMemberWallet
);

// 🏛️ Record transfer from coordinator to SFA bank
walletRouter.post(
  "/coordinator/transfer-to-bank",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  coordinatorTransferToBank
);

// 🛠️ Update coordinator payment acceptance details
walletRouter.post(
  "/coordinator/payment-details",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  upload.single("qrCodeFile"),
  updateCoordinatorPaymentDetails
);

// 📝 Member: Submit manual payment proof
walletRouter.post(
  "/manual-payment/submit",
  verifyAccessToken,
  upload.single("proofDocument"),
  submitManualPaymentProof
);

// 📋 Coordinator: Get pending manual payments
walletRouter.get(
  "/coordinator/pending-manual-payments",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  getCoordinatorPendingManualPayments
);

// 📜 Coordinator: Get manual payment history (Approved/Rejected)
walletRouter.get(
  "/coordinator/manual-payment-history",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  getCoordinatorManualPaymentHistory
);

// ✅ Coordinator: Verify manual payment proof
walletRouter.post(
  "/manual-payment/:submissionId/verify",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  verifyManualPaymentProof
);

// 💸 Coordinator: Deduct from Member Wallet for Collection
walletRouter.post(
  "/coordinator/deduct-member-wallet",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  deductFromMemberWallet
);

// 📊 Coordinator: Monthly & Yearly Reports
walletRouter.get(
  "/coordinator/monthly-report",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  getCoordinatorMonthlyReport
);

walletRouter.get(
  "/coordinator/yearly-report",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  getCoordinatorYearlyReport
);

// 📊 Coordinator: Dashboard Stats (Summary Cards)
walletRouter.get(
  "/coordinator/dashboard-stats",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  getCoordinatorDashboardStats
);

// 🔔 Coordinator: Send Notification to assigned members
walletRouter.post(
  "/coordinator/send-notification",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  sendNotificationToAssignedMembers
);

// ✅ Coordinator: First Stage Financial Request Verification
walletRouter.put(
  "/coordinator/financial-request/:requestId/verify",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  coordinatorReviewRequest
);

walletRouter.get(
  "/coordinator/financial-requests",
  verifyAccessToken,
  verifyCoordinatorOrAdmin,
  getCoordinatorFinancialRequests
);

// ═══════════════════════════════════════════════════════════
// HQ ADMIN / DIVISION ADMIN ROUTES
// ═══════════════════════════════════════════════════════════

// 💸 Apply collection deduction
walletRouter.post(
  "/collection-deduction",
  verifyAccessToken,
  verifyAdminAny,
  applyCollectionDeduction
);

// 🔄 Initiate HQ Transfer Settlement
walletRouter.post(
  "/hq-transfer/initiate",
  verifyAccessToken,
  verifyAdminAny,
  initiateHQTransferSettlement
);

// 📤 Upload proof for settlement
walletRouter.post(
  "/hq-transfer/:settlementId/proof",
  verifyAccessToken,
  uploadTransferProof
);

// ✅ Approve settlement (Admin)
walletRouter.post(
  "/hq-transfer/:settlementId/approve",
  verifyAccessToken,
  verifyAdminAny,
  approveHQTransferSettlement
);

// ❌ Reject settlement (Admin)
walletRouter.post(
  "/hq-transfer/:settlementId/reject",
  verifyAccessToken,
  verifyAdminAny,
  rejectHQTransferSettlement
);

// 📋 Get all HQ transfer settlements (Admin)
walletRouter.get(
  "/hq-transfer/all",
  verifyAccessToken,
  verifyAdminAny,
  getAllHQTransferSettlements
);

// ═══════════════════════════════════════════════════════════
// ADMIN ROUTES (HQ Admin, Division Admin, Master Admin)
// ═══════════════════════════════════════════════════════════

// 📊 Wallet dashboard stats
walletRouter.get(
  "/admin/stats",
  verifyAccessToken,
  verifyAdminAny,
  adminWalletStats
);

// 👁️ View specific member wallet
walletRouter.get(
  "/admin/member/:memberId",
  verifyAccessToken,
  verifyAdminAny,
  adminGetMemberWallet
);

// 📋 List all member wallets
walletRouter.get(
  "/admin/all-member-wallets",
  verifyAccessToken,
  verifyAdminAny,
  adminGetAllMemberWallets
);

// 📋 List all coordinator wallets
walletRouter.get(
  "/admin/all-coordinator-wallets",
  verifyAccessToken,
  verifyAdminAny,
  adminGetAllCoordinatorWallets
);

// ⚖️ Manual adjustment (credit / debit)
walletRouter.post(
  "/admin/adjustment",
  verifyAccessToken,
  verifyAdminAny,
  adminAdjustment
);

// 🔄 Reverse a transaction
walletRouter.post(
  "/admin/reverse/:transactionId",
  verifyAccessToken,
  verifyAdminAny,
  reverseTransaction
);

// 📜 Admin: Get global manual payment history (Approved/Rejected)
walletRouter.get(
  "/admin/manual-payment-history",
  verifyAccessToken,
  verifyAdminAny,
  adminGetManualPaymentHistory
);

// 📊 HQ Admin: Monthly & Yearly Reports
walletRouter.get(
  "/hq-admin/monthly-report",
  verifyAccessToken,
  verifyLobbyAdmin, // Strictly HQ
  getHQAdminMonthlyReport
);

walletRouter.get(
  "/hq-admin/yearly-report",
  verifyAccessToken,
  verifyLobbyAdmin,
  getHQAdminYearlyReport
);

walletRouter.get(
  "/hq-admin/member-report/:memberId",
  verifyAccessToken,
  verifyLobbyAdmin,
  getHQAdminMemberReport
);

// 📊 Division Admin: Monthly & Yearly Reports
walletRouter.get(
  "/division-admin/monthly-report",
  verifyAccessToken,
  verifyAdminAny, // Allows Division, Master
  getDivisionAdminMonthlyReport
);

walletRouter.get(
  "/division-admin/yearly-report",
  verifyAccessToken,
  verifyAdminAny,
  getDivisionAdminYearlyReport
);

module.exports = walletRouter;
