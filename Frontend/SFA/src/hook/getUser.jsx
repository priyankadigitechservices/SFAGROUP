import { getUser } from "@/services/api/api";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/slice/userSlice";

export const useUser = () => {
  const dispatch = useDispatch();
  const userProfileMutation = useMutation({
    mutationFn: getUser,
    onSuccess: (data) => {
      console.log(data)
      dispatch(setUser(data));
    },
    onError: (error) => {
      console.error("Logout failed", error);
    },
  });

  return { userProfileMutation };
}