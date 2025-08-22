import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, role, loading } = useSelector((state) => state.user);

  if (loading) {
    return <p>Loading...</p>; // Or show a spinner here
  }
// console.log("user" , user)
  // ❌ If not logged in
  if (!user) {
    return <Navigate to="/" replace />; // Go to login
  }
 
  // ❌ If logged in but role not allowed
  // console.log(role)
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />; // Go to unauthorized page
  }

  // ✅ All good, show the page
  return <Outlet />;
};

export default ProtectedRoute;


