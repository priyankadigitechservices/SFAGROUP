import axios from "axios";
// import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
// import('dotenv')
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_DEVELOPMENT_MODE, // your backend URL
  withCredentials: true, // send cookies with every request
});

// axios Interceptor to handle 401 errors and refresh tokenj

const axiosRefresh = axios.create({
  baseURL: import.meta.env.VITE_DEVELOPMENT_MODE,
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
  const response = await axiosInstance.post("auth/register", {
    ...data,
  });
  console.log(response.data);
  return response.data;
};
export const login = async (data) => {
  // console.log(import.meta.env.VITE_DEVELOPMENT_MODE);
  const response = await axiosInstance.post("auth/login", {
    ...data,
  });
  console.log(response.data);
  return response.data;
};
export const refresh = async () => {
  const response = await axiosInstance.post("/auth/refresh");
  return response.data;
};

export const getUser = async () => {
  console.log("api calling get user");
  const response = await axiosInstance.get("/getProfile");
  console.log(response.data, "this is response from get user api");
  return response.data;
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
      "Lobby Admin": "lobby-admin",
      "Division Admin": "division-admin",
      "Zone Admin": "zone-admin",
      "Super Admin": "super-admin",
    };

    // Get the correct API prefix based on the role
    const rolePath = rolePaths[role] || "lobby-admin"; // default fallback

    // Send page & limit as query params
    const response = await axiosInstance.get(`/${rolePath}/applications`, {
      params, // ✅ this automatically sends ?page=...&limit=...
    });

    console.log(response.data, "this is response from getMyApplications");
    return response.data;
  } catch (error) {
    console.error("Error fetching applications:", error);
    throw error;
  }
};


export const getAllMembers = async () => {
  const response = await axiosInstance.get("/lobby-admin/all-members");
  console.log(response.data, "this is response from getAllMembers");
  return response.data;
};

export const getApplicationStatusCounts = async () => {
  console.log("api calling");
  const response = await axiosInstance.get(
    "/lobby-admin/application-status-counts"
  );
  console.log(
    response.data,
    "this is response from getApplicationStatusCounts"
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

    console.log(response.data, "this is response from getMyApplications");
    return response.data;
  } catch (error) {
    console.error("Error fetching applications:", error);
    throw error;
  }
};

export const getDivisionDashboardStats = async () => {
  const response = await axiosInstance.get("/division-admin/dashboard-stats");
  console.log(response.data, "this is response from getDivisionDashboardStats");
  return response.data;
};

export const createAnnouncement = async (data) => {
  const response = await axiosInstance.post("/division-admin/create-announcement", {
    ...data,
  });
  console.log(response.data, "this is response from createAnnouncement");
  return response.data;
};


// ✅ Delete announcement
export const deleteAnnouncement = async (announcementId) => {
  const response = await axiosInstance.delete(
    `/division-admin/${announcementId}`
  );
  console.log(response.data, "this is response from deleteAnnouncement");
  return response.data;
};

export default axiosInstance;
