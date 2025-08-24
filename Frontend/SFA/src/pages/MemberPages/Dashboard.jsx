import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ChartComponent } from "../chart";
import { getDetailedJoinDuration } from "@/utils/dateUtils";
import SFAInfo from "../SFAInfo";
// import {userProfileMutation} from "@/hook/getUser";
function Dashboard() {
  const { user, role } = useSelector((state) => state.user);
  const navigate = useNavigate();
 
  useEffect(() => {
    const sfaFormRequired =
      !user || !user.sfaDetails || user.sfaDetails.sfaStatus === "not active";

    if (sfaFormRequired) {
      navigate("/dashboard/sfa/form"); // 
    }
  }, [user, navigate]);

  // 🛑 Safety check while user is loading
  if (!user) return <p>Loading user info...</p>;

  const doj = new Date(user.createdAt).toLocaleString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const joinDuration = getDetailedJoinDuration(user.createdAt);

  return (
    <div className="container w-full mx-auto">
      <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
        {/* Welcome Card */}
        <div className="rounded-2xl bg-muted/50 p-4 shadow-sm space-y-2 flex flex-col items-start">
          <h1 className="text-3xl font-bold text-gray-700">Welcome,</h1>
          <h1 className="text-2xl font-bold text-gray-700">{user?.name}</h1>

          <p className="text-md text-gray-600">
            <span className="font-semibold">Designation:</span>{" "}
            {user?.designation || "N/A"}
          </p>

          <p className="text-md text-gray-600">
            <span className="font-semibold">Date of Joining:</span> {doj}
          </p>

          <p className="text-md text-gray-600">
            <span className="font-semibold">SFA ID:</span>{" "}
            {user?.sfaDetails?.sfaId || "N/A"}
          </p>

          <p className="text-md text-gray-600">
            <span className="font-semibold">Role:</span> {role}
          </p>

          <p className="text-md text-gray-600">
            <span className="font-semibold">Regular Member Since:</span>{" "}
            {joinDuration}
          </p>
        </div>

        {/* Payment Collection Placeholder */}
        <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex items-center justify-center">
          <p className="text-lg font-medium text-gray-700">
            Payment Collection
          </p>
        </div>

        {/* Chart Card */}
        <div className="rounded-2xl bg-muted/50 p-2 shadow-sm flex items-center justify-center">
          <ChartComponent />
        </div>
      </div>

      {/* Info Section */}
      <div className="min-h-[100vh] flex-1 rounded-2xl bg-muted/50 p-4 shadow-sm md:min-h-min">
        <SFAInfo />
      </div>
    </div>
  );
}

export default Dashboard;
