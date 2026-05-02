// components/RequireRole.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";

export default function RequireRole({ allowedRoles }) {
  const currentRole = useSelector(selectAuth).currentRole;

  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }

  const normalizeRole = (r) => {
    if (!r) return "";
    if (r === "Committee Member") return "General Committee Member";
    return r;
  };

  const currentRoleNormalized = normalizeRole(currentRole);

  const isAuthorized = allowedRoles.some(role => 
    normalizeRole(role) === currentRoleNormalized
  );

  const roleDashboardMap = {
    "Master Admin": "/master-admin/dashboard",
    "Division Admin": "/division-admin/dashboard",
    "HQ Admin": "/lobby-admin/dashboard",
    "Collection Admin": "/collection-admin/dashboard",
    "Zone Admin": "/zone-admin/dashboard",
    "General Committee Member": "/committee/dashboard",
    "Committee Member": "/committee/dashboard",
    "Central Committee Member": "/central-committee/dashboard",
    "Member": "/member/dashboard",
  };

  return isAuthorized ? (
    <Outlet />
  ) : (
    <Navigate 
      to="/unauthorized" 
      replace 
      state={{ 
        switching: true, 
        target: roleDashboardMap[currentRoleNormalized] || "/member/dashboard" 
      }} 
    />
  );
}
