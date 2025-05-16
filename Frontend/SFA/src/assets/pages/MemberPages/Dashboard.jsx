import React from "react";
import { ChartComponent } from "../chart";
import { useSelector } from "react-redux";
import { getDetailedJoinDuration } from "@/utils/dateUtils";
import SFAInfo from "../SFAInfo";

function Dashboard() {
  const { user, role } = useSelector((state) => state.user);
  const doj = new Date(user.createdAt).toLocaleString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const joinDuration = getDetailedJoinDuration(user.createdAt);
  return (
    <div className="container  w-full mx-auto">
      <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">

        {/* Welcome Card */}
        <div className="rounded-2xl bg-muted/50 p-4 shadow-sm space-y-2 flex flex-col items-start">
          <h1 className="text-3xl font-bold text-gray-700">Welcome,</h1>
          <h1 className="text-2xl font-bold text-gray-700">{user?.name}</h1>
          <p className="text-md text-gray-600">
            <span className="font-semibold">Designation:</span>
            {user?.designation}
          </p>
          <p className="text-md text-gray-600">
            <span className="font-semibold">Date of Joining:</span> {doj}
          </p>
          <p className="text-md text-gray-600">
            <span className="font-semibold">SFA ID:</span>{
              user?.sfaDetails ? user.sfaDetails.sfaId : "N/A"
            }
          </p>
          <p className="text-md text-gray-600">
            <span className="font-semibold">Role:</span> {role}
          </p>
          <p className="text-md text-gray-600">
            <span className="font-semibold">Regular Member Since:</span>{" "}
            {joinDuration}
          </p>
        </div>

        {/* Payment Collection Card */}
        <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex items-center justify-center">
          <p className="text-lg font-medium text-gray-700">
            Payment Collection
          </p>
        </div>

        {/* Chart Card */}
        <div className="rounded-2xl bg-muted/50 p-2 shadow-sm flex items-center justify-center">
          {/* <ChartComponent /> */}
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
