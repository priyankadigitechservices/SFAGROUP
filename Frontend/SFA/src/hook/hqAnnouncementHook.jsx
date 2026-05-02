import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../services/api/api";

const useHQAnnouncement = () => {
  const queryClient = useQueryClient();
  const createAnnouncementMutation = useMutation({
    mutationFn: async (data) => {
      const response = await axiosInstance.post("/hq-admin/create-announcement", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["hqAnnouncements"]);
    },
    onError: (error) => {
      console.error("Error creating HQ announcement:", error);
    },
  });

  const updateAnnouncementMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await axiosInstance.put(`/hq-admin/announcements/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["hqAnnouncements"]);
    },
  });

  const deleteAnnouncementMutation = useMutation({
    mutationFn: async (id) => {
      const response = await axiosInstance.delete(`/hq-admin/announcements/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["hqAnnouncements"]);
    },
  });

  return { createAnnouncementMutation, updateAnnouncementMutation, deleteAnnouncementMutation };
};

export default useHQAnnouncement;
