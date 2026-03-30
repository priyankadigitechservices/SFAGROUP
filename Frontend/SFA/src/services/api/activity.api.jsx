import api from "./api";

// Fetch role-specific activity logs
export const getActivityLogs = async () => {
  const response = await api.get("/activity-logs");
  // The backend standard is { success: true, data: [...] }
  return response.data;
};
