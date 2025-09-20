import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "@/services/api/api";
import { useState } from "react";

export default function LobbyMembersPage() {
  const { lobbyName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const viewMode = searchParams.get("view") || "tile";
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 12;
  const sortField = searchParams.get("sortField") || "name";
  const sortOrder = searchParams.get("sortOrder") || "asc";
  const filterText = searchParams.get("filter") || "";

  const [selectedMember, setSelectedMember] = useState(null);
  // Add this near the top, under useState
  const [searchInput, setSearchInput] = useState(filterText);

  const { data, error, isLoading } = useQuery({
    queryKey: [
      "lobbyMembers",
      lobbyName,
      page,
      limit,
      sortField,
      sortOrder,
      filterText,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit,
        sortField,
        sortOrder,
        filter: filterText,
      });
      const res = await axiosInstance.get(
        `/division-admin/lobby/${lobbyName}/members?${params}`
      );
      console.log(res.data)
      return res.data;
    },
    keepPreviousData: true,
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
  if (error)
    return <div className="text-center mt-10 text-red-500">Failed to load</div>;

  const totalPages = data.totalPages;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-4 text-gray-800">
        Lobby: {data.lobby}
      </h1>

      {/* View Toggle */}
      <div className="flex items-center space-x-4 mb-4">
        <button
          onClick={() => updateSearchParams({ view: "tile" })}
          className={`px-4 py-2 rounded ${
            viewMode === "tile" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Tile View
        </button>
        <button
          onClick={() => updateSearchParams({ view: "table" })}
          className={`px-4 py-2 rounded ${
            viewMode === "table" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Table View
        </button>
      </div>

      {/* Filter and Sort */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by name..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="px-3 py-2 border rounded"
        />
        <button
          onClick={() => updateSearchParams({ filter: searchInput, page: 1 })}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Search
        </button>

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

      {/* Member Display */}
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
                onClick={() =>
                  setSelectedMember({ member, totalApplications, applications })
                }
              >
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={member.Avatar || "/default-avatar.png"}
                    alt={member.name}
                    className="w-14 h-14 rounded-full border object-cover"
                  />
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {member.name}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {member.designation}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-gray-500">Email: {member.email}</p>
                <p className="text-sm text-gray-500">Phone: {member.phone}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Total Applications: {totalApplications}
                </p>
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
                  <th className="p-3 text-left">Avatar</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Designation</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Phone</th>
                  <th className="p-3 text-left">Total Applications</th>
                  <th className="p-3 text-left">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.members.map(
                  ({ member, totalApplications, applications }, index) => (
                    <tr key={member._id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3">
                        <img
                          src={member.Avatar || "/default-avatar.png"}
                          alt={member.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      </td>
                      <td className="p-3">{member.name}</td>
                      <td className="p-3">{member.designation}</td>
                      <td className="p-3">{member.email}</td>
                      <td className="p-3">{member.phone}</td>
                      <td className="p-3">{totalApplications}</td>
                      <td className="p-3">
                        <button
                          onClick={() =>
                            setSelectedMember({
                              member,
                              totalApplications,
                              applications,
                            })
                          }
                          className="text-blue-500 hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Member Detail Overlay */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-white w-full max-w-3xl p-6 rounded-2xl shadow-lg overflow-y-auto max-h-[90vh] relative"
            >
              <button
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl"
              >
                ✕
              </button>

              <div className="flex items-center space-x-4 mb-4">
                <img
                  src={selectedMember.member.Avatar || "/default-avatar.png"}
                  alt={selectedMember.member.name}
                  className="w-24 h-24 rounded-full border"
                />
                <div>
                  <h2 className="text-2xl font-bold">
                    {selectedMember.member.name}
                  </h2>
                  <p className="text-gray-600">
                    SFA ID: {selectedMember.member.sfaId}
                  </p>
                  <p className="text-gray-600">
                    Email: {selectedMember.member.email}
                  </p>
                  <p className="text-gray-600">
                    Phone: {selectedMember.member.phone}
                  </p>
                  <p className="text-gray-600">
                    Designation: {selectedMember.member.designation}
                  </p>
                  <p className="text-gray-600">
                    role: {selectedMember.member.role}
                  </p>
                  {selectedMember.member.gender && (
                    <p className="text-gray-600">
                      Gender: {selectedMember.member.gender}
                    </p>
                  )}
                </div>
              </div>

              <h3 className="text-xl font-semibold mt-6">
                Recent Applications
              </h3>
              <ul className="space-y-3 mt-2">
                {selectedMember.applications.map((app) => (
                  <li key={app._id} className="p-3 bg-gray-100 rounded-md">
                    <p>
                      <strong>ID:</strong> {app.formId}
                    </p>
                    <p>
                      <strong>Status:</strong> {app.formStatus}
                    </p>
                    <p>
                      <strong>Stage:</strong> {app.currentStage}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.div>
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
