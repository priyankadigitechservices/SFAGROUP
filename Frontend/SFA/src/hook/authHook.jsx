import { useMutation } from "@tanstack/react-query";
import { logoutApi, login, signup } from "@/services/api/api";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUser } from "@/services/api/api";
import {loginSuccess, logout} from "../redux/slice/authSlice";
// import { useSelector } from "react-redux";
export const useAuth = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  // const { role } = useSelector((state) => state.user);

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      dispatch(logout());
      navigate("/");
      toast.success("Logout successful");
    },
    onError: (error) => {
      console.error("Logout failed", error);
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (formdata) => {
      const data = await login(formdata); // login API
      return data; // contains roles, currentRole
    },
    onSuccess: (data) => {
      const currentRole = data.data.currentRole
      console.log(currentRole)
      dispatch(loginSuccess(data.data));
      // Redirect based on selected role
      switch (currentRole) {
        case "Member":
          navigate("/dashboard");
          break;
        case "Lobby Admin":
          navigate("/lobby-admin/dashboard");
          break;
        case "Division Admin":
          navigate("/division-admin/dashboard");
          break;
        case "Zone Admin":
          navigate("/zone-admin/dashboard");
          break;
        case "Collection Admin":
          navigate("/collection-admin/dashboard");  
          break;
        case "Master Admin":
          console.log("object")
          navigate("/master-admin/dashboard");  
          break;
        default:
          navigate("/unauthorized");
      }
      toast.success("Login successful");
    },
    onError: (error) => {
      console.log(error)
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
      navigate("/success");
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
