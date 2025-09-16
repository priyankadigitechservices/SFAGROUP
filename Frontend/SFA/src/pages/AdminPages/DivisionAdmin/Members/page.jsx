import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "@/services/api/api";
import { useState, useEffect } from "react";

export default function LobbyMembersPage() {
  const { lobbyName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const viewMode = searchParams.get("view") || "tile"; // "tile" or "table"
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 6;
  const sortField = searchParams.get("sortField") || "name";
  const sortOrder = searchParams.get("sortOrder") || "asc";
  const filterText = searchParams.get("filter") || "";

  const [expanded, setExpanded] = useState(null);

  const { data, error, isLoading } = useQuery({
    queryKey: ["lobbyMembers", lobbyName, page, limit, sortField, sortOrder, filterText],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit,
        sortField,
        sortOrder,
        filter: filterText
      });
      const res = await axiosInstance.get(`/division-admin/lobby/${lobbyName}/members?${params}`);
      return res.data;
    },
    keepPreviousData: true // Keeps previous data while loading new
  });

  const updateSearchParams = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    for (const key in updates) {
      if (updates[key] != null) {
        newParams.set(key, updates[key]);
      }
    }
    setSearchParams(newParams);
  };

  if (isLoading) return <div className="text-center mt-10">Loading...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">Failed to load</div>;

  const totalPages = data.totalPages;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-4 text-gray-800">Lobby: {data.lobby}</h1>

      {/* View Toggle */}
      <div className="flex items-center space-x-4 mb-4">
        <button
          onClick={() => updateSearchParams({ view: "tile" })}
          className={`px-4 py-2 rounded ${viewMode === "tile" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
        >
          Tile View
        </button>
        <button
          onClick={() => updateSearchParams({ view: "table" })}
          className={`px-4 py-2 rounded ${viewMode === "table" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
        >
          Table View
        </button>
      </div>

      {/* Filter and Sort */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by name..."
          defaultValue={filterText}
          onBlur={(e) => updateSearchParams({ filter: e.target.value, page: 1 })}
          className="px-3 py-2 border rounded"
        />
        <select
          value={sortField}
          onChange={(e) => updateSearchParams({ sortField: e.target.value })}
          className="px-3 py-2 border rounded"
        >
          <option value="name">Name</option>
          <option value="email">Email</option>
          <option value="phone">Phone</option>
        </select>
        <select
          value={sortOrder}
          onChange={(e) => updateSearchParams({ sortOrder: e.target.value })}
          className="px-3 py-2 border rounded"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {viewMode === "tile" ? (
          <motion.div
            key="tile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {data.members.map(({ member, totalApplications, applications }) => (
              <motion.div
                key={member._id}
                layout
                className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setExpanded(expanded === member._id ? null : member._id)}
              >
                <h2 className="text-xl font-semibold text-gray-700">{member.sfaId}</h2>
                <h2 className="text-xl font-semibold text-gray-700">{member.name}</h2>
                <p className="text-sm text-gray-500">Email: {member.email}</p>
                <p className="text-sm text-gray-500">Phone: {member.phone}</p>
                <p className="text-sm text-gray-500 mt-2">Total Applications: {totalApplications}</p>

                <AnimatePresence>
                  {expanded === member._id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 overflow-hidden"
                    >
                      <h3 className="font-semibold text-gray-600 mb-2">Applications:</h3>
                      <ul className="space-y-2 max-h-48 overflow-y-auto">
                        {applications.map((app) => (
                          <li key={app._id} className="p-3 bg-gray-100 rounded-md">
                            <p><strong>ID:</strong> {app.formId}</p>
                            <p><strong>Status:</strong> {app.formStatus}</p>
                            <p><strong>Stage:</strong> {app.currentStage}</p>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <table className="min-w-full bg-white rounded-lg shadow-md overflow-hidden">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">SNo</th>
                  <th className="p-3 text-left">SFA ID</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Phone</th>
                  <th className="p-3 text-left">Total Applications</th>
                  <th className="p-3 text-left">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.members.map(({ member, totalApplications, applications },index) => (
                  <tr key={member._id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{index  + 1} </td>
                    <td className="p-3">{member.sfaId}</td>
                    <td className="p-3">{member.name}</td>
                    <td className="p-3">{member.email}</td>
                    <td className="p-3">{member.phone}</td>
                    <td className="p-3">{totalApplications}</td>
                    <td className="p-3">
                      <button
                        onClick={() => setExpanded(expanded === member._id ? null : member._id)}
                        className="text-blue-500 hover:underline"
                      >
                        {expanded === member._id ? "Hide" : "Show"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <AnimatePresence>
              {expanded && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-gray-50 p-4 rounded-md mt-2 shadow-inner"
                >
                  {data.members.map(({ member, applications }) => (
                    expanded === member._id && (
                      <div key={member._id}>
                        <h3 className="font-semibold text-gray-700">{member.name}'s Applications</h3>
                        <ul className="space-y-2 max-h-48 overflow-y-auto mt-2">
                          {applications.map((app) => (
                            <li key={app._id} className="p-3 bg-white rounded-md border">
                              <p><strong>ID:</strong> {app.formId}</p>
                              <p><strong>Status:</strong> {app.formStatus}</p>
                              <p><strong>Stage:</strong> {app.currentStage}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pagination */}
      <div className="flex justify-center items-center mt-6 space-x-4">
        <button
          onClick={() => updateSearchParams({ page: page - 1 })}
          disabled={page === 1}
          className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => updateSearchParams({ page: page + 1 })}
          disabled={page === totalPages}
          className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
