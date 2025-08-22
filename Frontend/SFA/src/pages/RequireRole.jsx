// components/RequireRole.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export default function RequireRole({ allowedRoles }) {
  const { user } = useSelector((state) => state.user);
  // console.log(user.role)
  if (!user) return <Navigate to="/" replace />;

  return allowedRoles.includes(user.role) ? (
    <Outlet />
  ) : (
    <Navigate to="/unauthorized" replace />
  );
}
