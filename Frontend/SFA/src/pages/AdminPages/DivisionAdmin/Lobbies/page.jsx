import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/services/api/api";

export default function LobbiesPage() {
  const navigate = useNavigate();

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["lobbies"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/hqs");
      console.log(res.data)
      return res.data.hqs;
    },
  });

  useEffect(() => {
    refetch(); // Fetch on mount
  }, []);

  if (isLoading) {
    return <div className="text-center mt-16 text-gray-500 text-lg">Loading lobbies...</div>;
  }

  if (error) {
    return (
      <div className="text-center mt-16 text-red-500 text-lg">
        Failed to load lobbies.
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">Available Lobbies</h1>

      {data?.length === 0 ? (
        <div className="text-center text-gray-500 text-lg">No lobbies found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <AnimatePresence>
            {data.map((lobby, index) => (
              <motion.div
                key={lobby._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.07, duration: 0.3 }}
                className="bg-white p-6 rounded-xl shadow hover:shadow-lg hover:scale-[1.02] transition-all cursor-pointer border border-gray-200"
                onClick={() =>
                  navigate(
                    `/division-admin/lobby/${encodeURIComponent(lobby._id)}/members`
                  )
                }
              >
                <h2 className="text-lg font-semibold text-gray-700 text-center capitalize">
                  {lobby.name}
                </h2>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
