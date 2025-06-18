import axios from "axios";
// import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
// import('dotenv')
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_DEVELOPMENT_MODE, // your backend URL
  withCredentials: true, // send cookies with every request
}); 

// axios Interceptor to handle 401 errors and refresh tokenj

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    // const navigate = useNavigate();
    const originalRequest = error.config;

    // Only retry once to avoid infinite loop
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await axiosInstance.post("/auth/refresh"); // this will set new access token via cookie

        // Retry the original request
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        toast.error("Session expired. Please log in again.");
        // navigate("/");
        window.location.href = "/"; // redirect to login page 
         // redirect to login if refresh token fails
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
  console.log(import.meta.env.VITE_PRODUCTION_MODE)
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
  const response = await axiosInstance.get("/getProfile");
  return response.data; 
};

export const logout = async () => {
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

export const paymentData= async () => {
  const response = await axiosInstance.get("/payment");
  return response.data;
};

export default axiosInstance;

