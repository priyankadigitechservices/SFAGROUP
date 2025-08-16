import { useMutation } from "@tanstack/react-query";
import { logout, login, signup } from "@/services/api/api";
import { useDispatch } from "react-redux";
import { clearUser, setUser } from "../redux/slice/userSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUser } from "@/services/api/api";
// import { useSelector } from "react-redux";
export const useAuth = () => { 
  const navigate = useNavigate();
  const dispatch = useDispatch();
  // const { role } = useSelector((state) => state.user);

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      dispatch(clearUser());
      navigate("/");
      toast.success("Logout successful");
    },
    onError: (error) => {
      console.error("Logout failed", error);
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (formdata) => {
      const LOGIN_DATA = await login(formdata);
      console.log("object", LOGIN_DATA);

      const userData = await getUser();
      return userData;
    },
    onSuccess: (data) => {
      const role = data.data.role;
      dispatch(setUser(data));
      if (role === "Member") {
        navigate("/dashboard");
      } else if (role === "Lobby Admin") {
        navigate("/lobby-admin/dashboard");
      } else if (role === "Division Admin") {
        navigate("/division-admin/dashboard");
      } else if (role === "Zone Admin") {
        navigate("/zone-admin/dashboard");
      }

      toast.success("Login successful");
    },
    onError: (error) => {
      if (!error.response) {
        console.log(error.response);
        toast.error("Server is unreachable. Please try again later.");
      } else {
        toast.error(error.response.data.message || "Login failed");
        console.log(error.response.data.message);
      }
      console.log(error.response.data.message);
    },
  });
  const signupMutation = useMutation({
    mutationFn: signup,
    onSuccess: () => {
      navigate("/registration-success");
      toast.success("registration successful");
    },
    onError: (error) => {
      console.log("gsgs");
      if (!error.response) {
        console.error("Network/server error:", error.message);
      }
      console.error("Logout failed", error.message);
    },
  });

  return { logoutMutation, loginMutation, signupMutation };
};
