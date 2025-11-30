// axiosPublic.js
import axios from "axios";

export const axiosPublic = axios.create({
  baseURL: import.meta.env.VITE_PRODUCTION_MODE,
  withCredentials: true,
});