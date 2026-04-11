// components/RequireRole.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";

export default function RequireRole({ allowedRoles }) {
  const currentRole = useSelector(selectAuth).currentRole;

  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }

  const isAuthorized = allowedRoles.some(role => 
    role === currentRole || 
    (role === "General Committee Member" && currentRole === "Committee Member")
  );

  return isAuthorized ? (
    <Outlet />
  ) : (
    <Navigate to="/unauthorized" replace />
  );
}
