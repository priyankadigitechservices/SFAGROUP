import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom"; // for navigation
import axiosInstance from "@/services/api/api";

export default function LobbiesPage() {
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ["lobbies"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/lobbies");
      return res.data.lobbies;
    },
  });

  const { data, error, isLoading, refetch } = query;

  useEffect(() => {
    refetch(); // Fetch on mount
  }, []);

  if (isLoading) return <div className="text-center mt-10">Loading...</div>;
  if (error)
    return (
      <div className="text-center mt-10 text-red-500">
        Error loading lobbies
      </div>
    );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Lobbies</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {data.map((lobby, index) => (
            <motion.div
              key={lobby}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() =>
                navigate(
                  `/division-admin/lobby/${encodeURIComponent(lobby)}/members`
                )
              }
            >
              <h2 className="text-xl font-semibold text-gray-700">{lobby}</h2>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
