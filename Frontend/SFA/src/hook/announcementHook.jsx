import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance, { createAnnouncement } from "../services/api/api";

const useAnnouncement = () => {
  const queryClient = useQueryClient();
  const createAnnouncementMutation = useMutation({
    mutationFn: createAnnouncement,
    onSuccess: (data) => {
      console.log("Announcement created successfully:", data);
      // Optionally, you can invalidate and refetch queries here

      queryClient.invalidateQueries(["divisionAnnouncements"]);
    },
    onError: (error) => {
      console.error("Error creating announcement:", error);
      // Handle error (e.g., show notification)
    },
  });

  const updateAnnouncementMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return axiosInstance.put(
        `/division-admin/update-announcement/${id}`,
        data
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["announcements"]);
    },
  });

  return { createAnnouncementMutation, updateAnnouncementMutation };
};

export default useAnnouncement;
