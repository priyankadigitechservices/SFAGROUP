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
} from "@/components/ui/select";
import { toast } from "react-toastify";

export default function CollectionCoordinator() {
  const queryClient = useQueryClient();
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");

  // Fetch all members
  const { data: members } = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby-admin/all-members");
      return res.data.members;
    },
  });

  // Fetch all collection coordinators
  const {
    data: coordinators,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["collectionCoordinators"],
    queryFn: async () => {
      const res = await axiosInstance.get(
        "/lobby-admin/get-collection-coordinators"
      );
      return res.data.coordinators;
    },
  });
  console.log(coordinators);

  // Mutation to assign collection coordinator role
const assignMutation = useMutation({
  mutationFn: async (memberId) => {
    console.log(memberId);
    const res = await axiosInstance.patch(
      `/lobby-admin/collection-coordinators/${memberId}/assign`
    );
    return res.data; // always return data so onSuccess gets it
  },

  onSuccess: (data) => {
    queryClient.invalidateQueries(["collectionCoordinators"]);
    setAssignModalOpen(false);
    setSelectedMember("");
    toast.success("Collection Coordinator assigned successfully!");
    console.log(data);
  },

  onError: (error) => {
    console.error(error);

    // Extract backend message if available
    const message =
      error.response?.data?.message || "Failed to assign Collection Coordinator.";

    toast.error(message);
  },
});

  // Mutation to remove collection coordinator role
  const revokeMutation = useMutation({
    mutationFn: async (memberId) => {
      await axiosInstance.patch(
        `/lobby-admin/collection-coordinators/${memberId}/revoke`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collectionCoordinators"]);
      toast.success("Collection Coordinator role revoked successfully!");
    },
    onError: () => {
      toast.error("Failed to revoke Collection Coordinator role.");
    },
  });

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading coordinators.</div>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen font-sans">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">
          🎯 Manage Collection Coordinators
        </h1>
        <button
          onClick={() => setAssignModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md shadow transition"
        >
          + Assign Collection Coordinator
        </button>
      </div>

      {/* Coordinators Table */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Name
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Email
              </th>
              <th className="px-6 py-3 text-left font-medium text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {coordinators?.map((coordinator) => (
              <tr key={coordinator._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{coordinator.name}</td>
                <td className="px-6 py-4">{coordinator.email}</td>
                <td className="px-6 py-4 flex gap-2">
                  <button
                    onClick={() => {
                      const confirmed = window.confirm(
                        "Are you sure you want to revoke this member as Collection Coordinator?"
                      );
                      if (confirmed) revokeMutation.mutate(coordinator._id);
                    }}
                    disabled={revokeMutation.isLoading}
                    className="text-red-500 hover:underline"
                  >
                    {revokeMutation.isLoading ? "Revoking..." : "Revoke Role"}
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
                Assign Collection Coordinator
              </h2>

              <div className="space-y-4">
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
                    <SelectContent className="max-h-60 overflow-y-auto">
                      {members?.map((member, idx) => (
                        <SelectItem
                          key={ idx}
                          value={String(member._id)}
                        >{member.name} ({member.email})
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
                    disabled={!selectedMember || assignMutation.isLoading}
                    onClick={() => {
                      if (!selectedMember) return;

                      const confirmed = window.confirm(
                        "Are you sure you want to assign this member as Collection Coordinator?"
                      );

                      if (confirmed) {
                        assignMutation.mutate(selectedMember);
                      }
                    }}
                    className={`px-4 py-2 rounded-md text-white transition ${
                      !selectedMember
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
