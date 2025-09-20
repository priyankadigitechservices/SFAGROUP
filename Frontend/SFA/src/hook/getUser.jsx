import { getUser } from "@/services/api/api";
import { useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
// import { setUser } from "../redux/slice/userSlice";
import { setUserProfile } from "@/redux/slice/userProfile";

export const useUser = () => {
  const dispatch = useDispatch();
  console.log("adfadfaf");
  const query = useQuery({
    queryKey: ["user"],
    queryFn: getUser,
    staleTime: 0, // ← force it to refetch on every mount
    cacheTime: 0, // ← also disables background caching
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    onSuccess: (data) => {
      console.log(data);
      dispatch(setUserProfile(data)); // Save to Redux
    },
    onError: (error) => {
      console.error("Failed to fetch user profile", error);
    },
  });

  return query; // contains { data, isLoading, error, refetch, etc. }
};
