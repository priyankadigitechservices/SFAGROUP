import axiosInstance from "./api";
import { axiosPublic } from "./auth.api";

// ==================== MEMBER ENDPOINTS ====================

/**
 * Submit a new financial aid request
 * @param {FormData} formData - Form data with files
 */
export const submitFinancialRequest = async (formData) => {
  const response = await axiosInstance.post("/financial-request", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Get all financial requests for logged-in member
 */
export const getMemberFinancialRequests = async () => {
  const response = await axiosInstance.get("/financial-requests");
  return response.data;
};

/**
 * Get specific financial request details
 * @param {string} requestId - Request ID
 */
export const getFinancialRequestDetails = async (requestId) => {
  const response = await axiosInstance.get(`/financial-request/${requestId}`);
  console.log(response.data);
  return response.data;
};

// ==================== HQ ADMIN ENDPOINTS ====================

/**
 * Get all financial requests for HQ Admin
 * @param {string} status - Optional status filter
 */
export const getHQAdminFinancialRequests = async (status = "") => {
  const response = await axiosInstance.get("/hq-admin/financial-requests", {
    params: status ? { status } : {},
  });
  return response.data;
};

/**
 * HQ Admin review (approve/reject) request
 * @param {string} requestId - Request ID
 * @param {Object} data - { decision: "approved"|"rejected", notes: "..." }
 */
export const hqAdminReviewRequest = async (requestId, data) => {
  const response = await axiosInstance.put(
    `/hq-admin/financial-request/${requestId}/review`,
    data
  );
  return response.data;
};

/**
 * Assign committee members to request
 * @param {string} requestId - Request ID
 * @param {Object} data - { committeeMembers: ["id1", "id2", ...] }
 */
export const assignCommitteeMembers = async (requestId, data) => {
  const response = await axiosInstance.put(
    `/hq-admin/financial-request/${requestId}/assign-committee`,
    data
  );
  return response.data;
};

// ==================== COMMITTEE ENDPOINTS ====================

/**
 * Get requests assigned to logged-in committee member
 */
export const getCommitteeFinancialRequests = async () => {
  const response = await axiosInstance.get("/committee/financial-requests");
  return response.data;
};

/**
 * Get specific request details for committee member
 * @param {string} requestId - Request ID
 */
export const getCommitteeRequestDetails = async (requestId) => {
  const response = await axiosInstance.get(`/committee/financial-request/${requestId}`);
  return response.data;
};

/**
 * Submit committee member review
 * @param {string} requestId - Request ID
 * @param {Object} data - { documentReviews: [...], finalComment: "...", decision: "approved"|"rejected" }
 */
export const submitCommitteeReview = async (requestId, data) => {
  const response = await axiosInstance.put(
    `/committee/financial-request/${requestId}/review`,
    data
  );
  return response.data;
};

// ==================== COORDINATOR ENDPOINTS ====================

/**
 * Coordinator (First Stage) Verify financial request
 * @param {string} requestId 
 * @param {Object} data - { decision: "approved"|"rejected", notes: "..." }
 */
export const coordinatorVerifyFinancialRequest = async (requestId, data) => {
  const response = await axiosInstance.put(
    `/wallet/coordinator/financial-request/${requestId}/verify`,
    data
  );
  return response.data;
};

/**
 * Get financial requests assigned to the coordinator
 */
export const getCoordinatorFinancialRequests = async () => {
  const response = await axiosInstance.get("/wallet/coordinator/financial-requests");
  return response.data;
};

// ==================== DIVISION ADMIN ENDPOINTS ====================

/**
 * Get committee-approved requests
 */
export const getDivisionAdminApprovedRequests = async () => {
  const response = await axiosInstance.get("/division-admin/financial-requests/approved");
  return response.data;
};

/**
 * Initiate collection for approved request
 * @param {string} requestId - Request ID
 * @param {Object} data - { notes: "...", collectionAmount: 5000 }
 */
export const initiateFinancialCollection = async (requestId, data) => {
  const response = await axiosInstance.post(
    `/division-admin/financial-request/${requestId}/initiate-collection`,
    data
  );
  return response.data;
};

export const verifyFinancialRequestByDivisionAdmin = async (requestId, data) => {
   const response = await axiosInstance.post(`/division-admin/financial-request/${requestId}/verify`, data);
   return response.data;
};

// ==================== DEATH CLAIM ENDPOINTS ====================

export const generateDeathClaimLink = async (data) => {
  const response = await axiosInstance.post('/death-claim/generate', data);
  return response.data;
};

export const validateDeathClaimLink = async (sfaId, token, passkey = null) => {
  const url = `/death-claim/validate/${sfaId}/${token}${passkey ? `?passkey=${passkey}` : ""}`;
  const response = await axiosPublic.get(url);
  return response.data;
};

export const submitPublicDeathClaim = async (sfaId, token, formData) => {
  const response = await axiosPublic.post(`/death-claim/${sfaId}/${token}/submit`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

