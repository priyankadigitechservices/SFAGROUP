// components/RequireRole.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";

export default function RequireRole({ allowedRoles }) {
  console.log("rendering RequireRole with roles");
  
  const currentRole = useSelector(selectAuth).currentRole;
  console.log(currentRole, allowedRoles)
  if (!currentRole) {
    return <Navigate to="/" replace />;
  }

  return allowedRoles.includes(currentRole) ? (
    <Outlet />
  ) : (
    <Navigate to="/unauthorized" replace />
  );
}
