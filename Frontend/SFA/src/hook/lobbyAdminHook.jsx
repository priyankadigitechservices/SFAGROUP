import { useMutation } from "@tanstack/react-query";
import { getAllMembers as getAllMembersApi } from "@/services/api/api";

const useLobbyAdminHook = () => {
  // Custom hook logic here
  const getAllMembersMutation = useMutation({
    mutationFn: getAllMembersApi,
    onSuccess: (data) => {
      // Handle success (e.g., update state or show a success
    },
    onError: (error) => {
      console.error("❌ Fetch all members error", error);
      // Handle error (e.g., show error message)
    },
  });
  return { getAllMembersMutation };
};

export default useLobbyAdminHook;