import React from "react";
import { Outlet } from "react-router-dom";
import useAuth from "../hook/authHook";

import { Loader2 } from "lucide-react";

export default function CentralCommitteeMembersLayout() {
  const { logoutMutation } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex h-16 shrink-0 items-center justify-between px-4 md:px-6 border-b bg-white">
        <h1 className="text-base md:text-lg font-bold truncate text-blue-600">
         Central Committee Members Panel
        </h1>
        <button
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="text-sm font-medium text-red-600 hover:text-red-800 whitespace-nowrap ml-4 disabled:opacity-50 flex items-center gap-2"
        >
          {logoutMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Logging out...
            </>
          ) : (
            "Logout"
          )}
        </button>
      </header>
      <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}
