import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchMembers, assignCollectionAdmin, revokeCollectionAdmin } from "@/services/api/api";
import { toast } from "react-toastify";
import { data } from "react-router-dom";

export const useCollectionCoordinator = () => {
  const queryClient = useQueryClient();

  const { data: members, isLoading: isMembersLoading, isError: isMembersError } = useQuery({
    queryKey: ["collectionCoordinators"],
    queryFn: fetchMembers,
  });
  const assignMutation = useMutation({
    mutationFn: assignCollectionAdmin,
    onSuccess: () => {
      toast.success("Collection Admin assigned successfully!");
      queryClient.invalidateQueries(["collectionCoordinators"]);
    },
    onError: (error) => {
      toast.error("Error assigning Collection Admin: " + error.message);
    },
  });

  const revokeMutation = useMutation({
    mutationFn: revokeCollectionAdmin,
    onSuccess: () => {
      toast.success("Collection Admin revoked successfully!");
      queryClient.invalidateQueries(["collectionCoordinators"]);
    },
    onError: (error) => {
      toast.error("Error revoking Collection Admin: " + error.message);
    },
  });

  return {
    members,
    isMembersLoading,
    isMembersError,
    assignMutation,
    revokeMutation,
  };
};