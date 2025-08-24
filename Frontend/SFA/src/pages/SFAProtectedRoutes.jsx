import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";

const SFAProtectedRoute = () => {
  const { user, loading } = useSelector((state) => state.user);
  const [shouldRedirect, setShouldRedirect] = useState(false);

  const sfaFormIncomplete = !user || !user.sfaDetails;

  useEffect(() => {
    if (!loading && sfaFormIncomplete) {
      toast.info("Please complete your SFA form to access this section.");
      setShouldRedirect(true);
    }
  }, [loading, sfaFormIncomplete]);

  if (loading) return <p>Loading...</p>;

  if (shouldRedirect) {
    return <Navigate to="/dashboard/sfa/form" replace />;
  }

  return <Outlet />;
};

export default SFAProtectedRoute;
