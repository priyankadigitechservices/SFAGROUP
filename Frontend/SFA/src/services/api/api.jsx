import axios from "axios";
import { axiosPublic } from "./auth.api";
import { store } from "@/redux/store";

const baseURL = import.meta.env.PROD 
  ? import.meta.env.VITE_PRODUCTION_MODE 
  : import.meta.env.VITE_DEVELOPMENT_MODE;

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

const axiosRefresh = axios.create({
  baseURL,
  withCredentials: true,
});

// Inject current role into headers
axiosInstance.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const currentRole = state.auth?.currentRole;
    if (currentRole) {
      config.headers["x-current-role"] = currentRole;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Silently ignore 401s during page unload / navigation
    if (!error.response) return Promise.reject(error);

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;
      try {
        await axiosRefresh.post("/auth/refresh");
        return axiosInstance(originalRequest);
      } catch {
        // Silently redirect to login — do NOT reject so no console error appears
        window.location.href = "/";
        // Return a promise that never resolves — stops React Query from logging the error
        return new Promise(() => {});
      }
    }

    return Promise.reject(error);
  }
);

export const signup = async (data) => {
  const response = await axiosPublic.post("/auth/register", {
    ...data,
  });
  return response.data;
};

export const login = async (data) => {
  const response = await axiosPublic.post("/auth/login", {
    ...data,
  });
  return response.data;
};

export const refresh = async () => {
  const response = await axiosInstance.post("/auth/refresh");
  return response.data;
};

export const switchRole = async (role) => {
  const response = await axiosInstance.post("/auth/switch-role", { role });
  return response.data;
};

export const getUser = async () => {
  const response = await axiosInstance.get("/getProfile");
  return response.data.data;
};

export const logoutApi = async () => {
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
};

export const upload = async (formdata) => {
  const response = await axiosInstance.post("/sfa", formdata, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const paymentData = async () => {
  const response = await axiosInstance.get("/payment");
  return response.data;
};

export const getMyApplications = async (role, params = {}) => {
  try {
    const rolePaths = {
      "HQ Admin": "hq-admin",
      "Division Admin": "division-admin",
      "Zone Admin": "zone-admin",
      "Super Admin": "super-admin",
    };
    const rolePath = rolePaths[role] || "hq-admin";
    const response = await axiosInstance.get(`/${rolePath}/applications`, {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAllMembers = async () => {
  const response = await axiosInstance.get("/hq-admin/all-members");
  return response.data;
};

export const getApplicationStatusCounts = async () => {
  const response = await axiosInstance.get(
    "/hq-admin/application-status-counts"
  );
  return response.data.data;
};

export const getDivisionAllApplications = async (role, params = {}) => {
    const response = await axiosInstance.get(`/division-admin/applications`, {
      params,
    });
    return response.data;
};

export const getDivisionAllHelpRequests = async (params = {}) => {
  const response = await axiosInstance.get(`/division-admin/financial-requests`, {
    params,
  });
  return response.data;
};

export const getMasterDashboardStats = async () => {
  const response = await axiosInstance.get("/master-admin/get-dashboard-stats");
  return response.data;
};

export const getDivisionDashboardStats = async () => {
  const response = await axiosInstance.get("/division-admin/dashboard-stats");
  return response.data;
};

export const createAnnouncement = async (data) => {
  const response = await axiosInstance.post(
    "/division-admin/create-announcement",
    {
      ...data,
    }
  );
  return response.data;
};

export const deleteAnnouncement = async (announcementId) => {
  const response = await axiosInstance.delete(
    `/division-admin/${announcementId}`
  );
  return response.data;
};

export const fetchUserAnnouncements = async (limit = 3) => {
  const response = await axiosInstance.get(
    `/public/announcements/dashboard?limit=${limit}`
  );
  return response.data;
};

export const fetchAllUserAnnouncements = async (page = 1, limit = 20) => {
  const response = await axiosInstance.get(
    `/public/announcements?page=${page}&limit=${limit}`
  );
  return response.data;
};

export const fetchAnnouncementById = async (id) => {
  const response = await axiosInstance.get(`/public/announcements/${id}`);
  return response.data;
};

export const fetchMembers = async () => {
  const response = await axiosInstance.get(
    "hq-admin/collection-coordinators/members"
  );
  return response.data;
};

export const assignCollectionAdmin = async (memberId) => {
  const response = await axiosInstance.post(
    "hq-admin/collection-coordinators/assign",
    { memberId }
  );
  return response.data;
};

export const revokeCollectionAdmin = async (memberId) => {
  const response = await axiosInstance.post(
    "hq-admin/collection-coordinators/revoke",
    { memberId }
  );
  return response.data;
};

export const getMyBenefits = async () => {
  const response = await axiosInstance.get("/my-benefits");
  return response.data;
};

export default axiosInstance;
