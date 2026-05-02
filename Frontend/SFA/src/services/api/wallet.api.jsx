import axiosInstance from "./api.jsx";

// ─── MEMBER ──────────────────────────────────────────────────
export const getMyWallet = async () => {
  const res = await axiosInstance.get("/wallet/my-wallet");
  return res.data;
};

export const getMyCoordinators = async () => {
  const res = await axiosInstance.get("/wallet/my-coordinators");
  return res.data;
};

export const toggleAutoDeduct = async (autoDeduct) => {
  const res = await axiosInstance.post("/wallet/toggle-auto-deduct", { autoDeduct });
  return res.data;
};

// ─── COORDINATOR ─────────────────────────────────────────────
export const recordDeposit = async (data) => {
  const res = await axiosInstance.post("/wallet/deposit", data);
  return res.data;
};

export const getCoordinatorWallet = async () => {
  const res = await axiosInstance.get("/wallet/coordinator-wallet");
  return res.data;
};

export const getCoordinatorMemberWallet = async (memberId) => {
  const res = await axiosInstance.get(`/wallet/coordinator/member/${memberId}`);
  return res.data;
};

export const coordinatorTransferToBank = async (data) => {
  const res = await axiosInstance.post("/wallet/coordinator/transfer-to-bank", data);
  return res.data;
};

export const updateCoordinatorPaymentDetails = async (data) => {
  const res = await axiosInstance.post("/wallet/coordinator/payment-details", data);
  return res.data;
};

export const deductFromMemberWallet = async (data) => {
  const res = await axiosInstance.post("/wallet/coordinator/deduct-member-wallet", data);
  return res.data;
};

export const exemptMemberFromCollection = async (data) => {
  const res = await axiosInstance.post("/wallet/coordinator/exempt-member-collection", data);
  return res.data;
};

export const getCoordinatorMonthlyReport = async () => {
  const res = await axiosInstance.get("/wallet/coordinator/monthly-report");
  return res.data;
};

export const getCoordinatorYearlyReport = async () => {
  const res = await axiosInstance.get("/wallet/coordinator/yearly-report");
  return res.data;
};

export const getCoordinatorDashboardStats = async () => {
  const res = await axiosInstance.get("/wallet/coordinator/dashboard-stats");
  return res.data;
};

// ─── ADMIN ───────────────────────────────────────────────────
export const adminGetWalletStats = async () => {
  const res = await axiosInstance.get("/wallet/admin/stats");
  return res.data;
};

export const adminGetAllMemberWallets = async (params = {}) => {
  const res = await axiosInstance.get("/wallet/admin/all-member-wallets", { params });
  return res.data;
};

export const adminGetAllCoordinatorWallets = async (params = {}) => {
  const res = await axiosInstance.get("/wallet/admin/all-coordinator-wallets", { params });
  return res.data;
};

export const adminGetMemberWallet = async (memberId) => {
  const res = await axiosInstance.get(`/wallet/admin/member/${memberId}`);
  return res.data;
};

export const adminAdjustment = async (data) => {
  const res = await axiosInstance.post("/wallet/admin/adjustment", data);
  return res.data;
};

export const applyCollectionDeduction = async (data) => {
  const res = await axiosInstance.post("/wallet/collection-deduction", data);
  return res.data;
};

export const requestTransactionReversal = async (transactionId, formData) => {
  const res = await axiosInstance.post(`/wallet/admin/request-reversal/${transactionId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const verifyTransactionReversal = async (requestId, status, remarks) => {
  const res = await axiosInstance.post(`/wallet/central/verify-reversal/${requestId}`, { status, adminRemarks: remarks });
  return res.data;
};

export const adminGetManualPaymentHistory = async (params = {}) => {
  const res = await axiosInstance.get("/wallet/admin/manual-payment-history", { params });
  return res.data;
};

// ─── HQ TRANSFER ─────────────────────────────────────────────
export const initiateHQTransfer = async (data) => {
  const res = await axiosInstance.post("/wallet/hq-transfer/initiate", data);
  return res.data;
};

export const uploadTransferProof = async (settlementId, proofDocument) => {
  const res = await axiosInstance.post(`/wallet/hq-transfer/${settlementId}/proof`, { proofDocument });
  return res.data;
};

export const approveSettlement = async (settlementId, remarks) => {
  const res = await axiosInstance.post(`/wallet/hq-transfer/${settlementId}/approve`, { remarks });
  return res.data;
};

export const rejectSettlement = async (settlementId, remarks) => {
  const res = await axiosInstance.post(`/wallet/hq-transfer/${settlementId}/reject`, { remarks });
  return res.data;
};

export const getAllHQTransferSettlements = async (params = {}) => {
  const res = await axiosInstance.get("/wallet/hq-transfer/all", { params });
  return res.data;
};

// ─── MANUAL PAYMENT PROOF ────────────────────────────────────
export const submitManualPaymentProof = async (formData) => {
  const res = await axiosInstance.post("/wallet/manual-payment/submit", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const getPendingManualPayments = async () => {
  const res = await axiosInstance.get("/wallet/coordinator/pending-manual-payments");
  return res.data;
};

export const verifyManualPayment = async (submissionId, data) => {
  const res = await axiosInstance.post(`/wallet/manual-payment/${submissionId}/verify`, data);
  return res.data;
};

export const getManualPaymentHistory = async (params = {}) => {
  const res = await axiosInstance.get("/wallet/coordinator/manual-payment-history", { params });
  return res.data;
};
