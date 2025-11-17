import axios from "axios";
// import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
// import('dotenv')
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_PRODUCTION_MODE, // your backend URL
  withCredentials: true, // send cookies with every request
});

// axios Interceptor to handle 401 errors and refresh token
const axiosRefresh = axios.create({
  baseURL: import.meta.env.VITE_PRODUCTION_MODE,
  withCredentials: true,
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;
      try {
        await axiosRefresh.post("/auth/refresh");
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        toast.error("Session expired. Please login again.");
        window.location.href = "/";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const signup = async (data) => {
  console.log("data", data);
  const response = await axiosInstance.post("/auth/register", {
    ...data,
  });
  console.log(response);
  return response.data;
};
export const login = async (data) => {
  const response = await axiosInstance.post("/auth/login", {
    ...data,
  });
  return response.data;
};
export const refresh = async () => {
  const response = await axiosInstance.post("/auth/refresh");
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

// api.js or wherever you define your API functions
export const getMyApplications = async (role, params = {}) => {
  try {
    // Map roles to their corresponding API paths
    const rolePaths = {
      "HQ Admin": "hq-admin",
      "Division Admin": "division-admin",
      "Zone Admin": "zone-admin",
      "Super Admin": "super-admin",
    };

    // Get the correct API prefix based on the role
    const rolePath = rolePaths[role] || "hq-admin"; // default fallback

    // Send page & limit as query params
    const response = await axiosInstance.get(`/${rolePath}/applications`, {
      params, // ✅ this automatically sends ?page=...&limit=...
    });
    console.log("res", response);
    return response.data;
  } catch (error) {
    console.error("Error fetching applications:", error);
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

// __________________ Division Admin APIs _______________________

export const getDivisionAllApplications = async (role, params = {}) => {
  try {
    // Send page & limit as query params
    const response = await axiosInstance.get(`/division-admin/applications`, {
      params, // ✅ this automatically sends ?page=...&limit=...
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching applications:", error);
    throw error;
  }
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

// ✅ Delete announcement
export const deleteAnnouncement = async (announcementId) => {
  const response = await axiosInstance.delete(
    `/division-admin/${announcementId}`
  );
  return response.data;
};

// Fetch announcements relevant to the current user for dashboard (limited)
export const fetchUserAnnouncements = async (limit = 3) => {
  const response = await axiosInstance.get(
    `/public/announcements/dashboard?limit=${limit}`
  );
  return response.data;
};

// Fetch all announcements relevant to the current user (paginated)
export const fetchAllUserAnnouncements = async (page = 1, limit = 20) => {
  const response = await axiosInstance.get(
    `/public/announcements?page=${page}&limit=${limit}`
  );
  return response.data;
};

// Fetch single announcement by id (for viewing)
export const fetchAnnouncementById = async (id) => {
  const response = await axiosInstance.get(`/public/announcements/${id}`);
  return response.data;
};

// Fetch all members with their SFA IDs
export const fetchMembers = async () => {
  const response = await axiosInstance.get(
    "hq-admin/collection-coordinators/members"
  );
  return response.data;
};

// Assign Collection Admin rights to a member
export const assignCollectionAdmin = async (memberId) => {
  const response = await axiosInstance.post(
    "hq-admin/collection-coordinators/assign",
    { memberId }
  );
  return response.data;
};

// Revoke Collection Admin rights from a member
export const revokeCollectionAdmin = async (memberId) => {
  const response = await axiosInstance.post(
    "hq-admin/collection-coordinators/revoke",
    { memberId }
  );
  return response.data;
};
export default axiosInstance;
