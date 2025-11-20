import { getUser } from "@/services/api/api";
import { useQuery } from "@tanstack/react-query";
// import { useDispatch } from "react-redux";
// import { setUser } from "../redux/slice/userSlice";
// import { setUserProfile } from "@/redux/slice/userProfile";

const useUser = () => {
  // const dispatch = useDispatch();
  const query = useQuery({
    queryKey: ["user"],
    queryFn: getUser,
    staleTime: 60000, // 1 minute
    cacheTime: 300000, // 5 minutes
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    // onSuccess: (data) => {
    //   console.log("useUser dispach on Success ");
    // },
    onError: (error) => {
      console.error("Failed to fetch user profile", error);
    },
  });

  return query; // contains { data, isLoading, error, refetch, etc. }
};

export default useUser;
