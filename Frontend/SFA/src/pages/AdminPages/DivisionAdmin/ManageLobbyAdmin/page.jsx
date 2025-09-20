import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import { FiX } from "react-icons/fi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // or wherever your components are exported from

export default function LobbyAdminStaffPage() {
  const queryClient = useQueryClient();
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");
  const [selectedLobby, setSelectedLobby] = useState("");

  const { data, error, isLoading } = useQuery({
    queryKey: ["lobbyAdmins"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/all-lobby-admins");
      return res.data;
    },
  });

  const { data: members } = useQuery({
    queryKey: ["members", selectedLobby],
    queryFn: async () => {
      const searchQuery = new URLSearchParams({ lobby: selectedLobby });
      const res = await axiosInstance.get(
        `/division-admin/all-members?${searchQuery.toString()}`
      );
      console.log(res.data);
      return res.data;
    },
    enabled: !!selectedLobby,
  });

  const { data: lobbies } = useQuery({
    queryKey: ["lobbies"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/lobbies");
      console.log("all lobbies", res.data.lobbies);
      return res.data.lobbies;
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async (adminId) => {
      console.log(adminId);
      await axiosInstance.patch(
        `/division-admin/lobby-admins/${adminId}/revoke`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["lobbyAdmins"]);
    },
  });

  const assignMutation = useMutation({
    mutationFn: async ({ memberId, lobbyId }) => {
      console.log(memberId, lobbyId);
      await axiosInstance.patch(
        `/division-admin/lobby-admins/${memberId}/assign`,
        {
          lobbyId,
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["lobbyAdmins"]);
      setAssignModalOpen(false);
      setSelectedMember("");
      setSelectedLobby("");
    },
  });

  if (isLoading) return <div className="text-center mt-10">Loading...</div>;
  if (error)
    return <div className="text-center mt-10 text-red-500">Failed to load</div>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen font-sans">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">
          🎯 Manage Lobby Admins
        </h1>
        <button
          onClick={() => setAssignModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md shadow transition"
        >
          + Assign Lobby Admin
        </button>
      </div>

      {/* Admins Table */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Avatar
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                SFA ID
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Name
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Email
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Phone
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Lobby
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data?.lobbyAdmins?.map((admin) => (
              <tr key={admin._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <img
                    src={admin.Avatar || "/default-avatar.png"}
                    alt={admin.name}
                    className="w-10 h-10 rounded-full object-cover border"
                  />
                </td>
                <td className="px-6 py-4">{admin.sfaId || "N/A"}</td>
                <td className="px-6 py-4">{admin.name}</td>
                <td className="px-6 py-4">{admin.email}</td>
                <td className="px-6 py-4">{admin.phone}</td>
                <td className="px-6 py-4">{admin.lobbyName || "N/A"}</td>
                <td className="px-6 py-4 flex gap-2">
                  <button
                    onClick={() => setSelectedAdmin(admin)}
                    className="text-indigo-600 hover:underline"
                  >
                    View Profile
                  </button>
                  <button
                    onClick={() => {
                      const confirmed = window.confirm(
                        "Are you sure you want to revoke this member as Lobby Admin?"
                      );
                      if (confirmed) revokeMutation.mutate(admin._id);
                    }}
                    disabled={revokeMutation.isLoading}
                    className="text-red-500 hover:underline"
                  >
                    {revokeMutation.isLoading ? "Revoking..." : "Revoke Rights"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {assignModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black bg-opacity-40 flex justify-center items-center px-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-lg w-full rounded-xl shadow-xl p-6 relative"
            >
              <button
                onClick={() => setAssignModalOpen(false)}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <FiX size={20} />
              </button>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Assign Lobby Admin
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    Select Lobby
                  </label>
                  <Select
                    value={selectedLobby}
                    onValueChange={(val) => setSelectedLobby(val)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="-- Select Lobby --" />
                    </SelectTrigger>
                    <SelectContent className={"max-h-60 overflow-y-auto"}>
                      {lobbies?.map((lobby, i) => (
                        <SelectItem key={i} value={lobby._id}>
                          {typeof lobby === "string" ? lobby : lobby.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    Select Member
                  </label>
                  <Select
                    value={selectedMember}
                    onValueChange={(val) => setSelectedMember(val)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="-- Select Member --" />
                    </SelectTrigger>
                    <SelectContent className={"max-h-60 overflow-y-auto"}>
                      {members?.members?.map((m) => (
                        <SelectItem key={m._id} value={m._id}>
                          {m.sfaId} {"  "}
                          <span className="font-bold"> {m.name} </span>(
                          {m.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end mt-6 gap-3">
                  <button
                    onClick={() => setAssignModalOpen(false)}
                    className="px-4 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={
                      !selectedMember ||
                      !selectedLobby ||
                      assignMutation.isLoading
                    }
                    onClick={() => {
                      if (!selectedMember || !selectedLobby) return;

                      const confirmed = window.confirm(
                        "Are you sure you want to assign this member as Lobby Admin?"
                      );

                      if (confirmed) {
                        assignMutation.mutate({
                          memberId: selectedMember,
                          lobbyId: selectedLobby,
                        });
                      }
                    }}
                    className={`px-4 py-2 rounded-md text-white transition ${
                      !selectedMember || !selectedLobby
                        ? "bg-blue-300 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {assignMutation.isLoading ? "Assigning..." : "Assign"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
