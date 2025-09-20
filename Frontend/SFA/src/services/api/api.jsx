import axios from "axios";
// import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
// import('dotenv')
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_PRODUCTION_MODE, // your backend URL
  withCredentials: true, // send cookies with every request
});

// axios Interceptor to handle 401 errors and refresh tokenj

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
  const response = await axiosInstance.post("auth/register", {
    ...data,
  });
  console.log(response.data);
  return response.data;
};
export const login = async (data) => {
  // console.log(import.meta.env.VITE_PRODUCTION_MODE);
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
  console.log("api calling get user")
  const response = await axiosInstance.get("/getProfile");
  console.log(response.data, "this is response from get user api")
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
export const getMyApplications = async () => {
  const response = await axiosInstance.get("/lobby-admin/applications");
  console.log(response.data, "this is response from getMyApplications");
  return response.data;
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
export const getDivisionDashboardStats = async () => {
  const response = await axiosInstance.get("/division-admin/dashboard-stats");
  console.log(response.data, "this is response from getDivisionDashboardStats");
  return response.data;
};
export default axiosInstance;
