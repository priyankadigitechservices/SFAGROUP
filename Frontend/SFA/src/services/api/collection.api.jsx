import axiosInstance from "@/services/api/api";
// GET division members
export const getDivisionMembers = async () => {
  const res = await axiosInstance.get("/division-admin/collection/division-members");
  return res.data.members;
};

export const initiateCollection = async (payload) => {
  const res = await axiosInstance.post("/division-admin/initiate-collection", payload);
  return res.data.collection;
};

// GET all collections
export const getCollections = async () => {
  const res = await axiosInstance.get("/division-admin/collection/all");
  return res.data.data;
};

// Edit amount
export const editAmount = async (payload) => {
  const res = await axiosInstance.post("/division-admin/collection/edit-amount", payload);
  return res.data;
};

// Scrap collection
export const scrapCollection = async (payload) => {
  const res = await axiosInstance.post("/division-admin/collection/scrap", payload);
  return res.data;
};

// Delete collection (hard delete)
export const deleteCollection = async (collectionId) => {
  const res = await axiosInstance.delete(`/division-admin/collection/${collectionId}`);
  return res.data;
};

// Initiate bulk collection (multiple beneficiaries)
export const initiateBulkCollection = async (payload) => {
  const res = await axiosInstance.post("/division-admin/initiate-bulk-collection", payload);
  return res.data;
};

// Get division dashboard statistics
export const getDivisionDashboardStats = async () => {
  const res = await axiosInstance.get("/division-admin/dashboard-stats");
  return res.data;
};

// Get active divisions
export const getActiveDivisions = async () => {
  const res = await axiosInstance.get("/divisions");
  return res.data.divisions || [];
};

// GET all member-wise contributions for a cycle
export const getCollectionContributions = async (collectionId) => {
    const res = await axiosInstance.get(`/division-admin/collection/${collectionId}/contributions`);
    return res.data;
};

// GET raw payment records (CSV data)
export const getRawPaymentRecords = async (params) => {
    const res = await axiosInstance.get("/raw-payments/records", { params });
    return res.data;
};

// GET available months for raw payments
export const getRawPaymentMonths = async () => {
    const res = await axiosInstance.get("/raw-payments/months");
    return res.data;
};