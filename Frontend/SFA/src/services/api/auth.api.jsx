// axiosPublic.js
import axios from "axios";

export const axiosPublic = axios.create({
  baseURL: import.meta.env.PROD 
    ? import.meta.env.VITE_PRODUCTION_MODE 
    : import.meta.env.VITE_DEVELOPMENT_MODE,
  withCredentials: true,
});