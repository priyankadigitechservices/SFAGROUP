import { useMutation } from "@tanstack/react-query";
import { logoutApi, login, signup } from "@/services/api/api";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loginSuccess, logout } from "../redux/slice/authSlice";

const useAuth = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      dispatch(logout());
      toast.success("Logout successful");
      navigate("/login", { replace: true });
    },
    onError: (error) => {
      console.error("Logout failed", error);
      // Still logout locally even if API fails
      dispatch(logout());
      toast.info("Logged out");
      navigate("/login", { replace: true });
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (formdata) => {
      const data = await login(formdata); // login API
      return data; // contains roles, currentRole
    },
    onSuccess: (data) => {
      const currentRole = data.data.currentRole;
      dispatch(loginSuccess(data.data));
      // Redirect based on selected role
      switch (currentRole) {
        case "Member":
          navigate("/member/dashboard");
          break;
        case "HQ Admin":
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
          navigate("/master-admin/dashboard");
          break;
        case "General Committee Member":
          navigate("/committee/dashboard");
          break;
        case "Central Committee Member":
          navigate("/central-committee/dashboard");
          break;
        default:
          navigate("/unauthorized");
      }
      toast.success("Login successful");
    },
    onError: (error) => {
      console.log(error);
      if (!error.response) {
        toast.error("Server is unreachable. Please try again later.");
      } else {
        toast.error(error.response.data.message || "Login failed");
      }
    },
  });

  const signupMutation = useMutation({
    mutationFn: signup,
    onSuccess: () => {
      navigate("/success");
      toast.success("registration successful");
    },
    onError: (error) => {
      if (!error.response) {
        console.error("Network/server error:", error.message);
      }
      console.error("Logout failed", error.message);
    },
  });

  return { logoutMutation, loginMutation, signupMutation };
};

export default useAuth;
