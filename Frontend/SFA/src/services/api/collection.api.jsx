import axiosInstance from "@/services/api/api";
// GET division members
export const getDivisionMembers = async () => {
  const res = await axiosInstance.get("/division-admin/collection/division-members");
  return res.data.members;
};

// INITIATE collection
export const initiateCollection = async (payload) => {
  const res = await axiosInstance.post("/division-admin/collection/initiate", payload);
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

// Initiate bulk collection (multiple beneficiaries)
export const initiateBulkCollection = async (payload) => {
  const res = await axiosInstance.post("/division-admin/collection/initiate-bulk", payload);
  return res.data;
};

// Get active divisions
export const getActiveDivisions = async () => {
  const res = await axiosInstance.get("/divisions");
  return res.data.divisions || [];
};