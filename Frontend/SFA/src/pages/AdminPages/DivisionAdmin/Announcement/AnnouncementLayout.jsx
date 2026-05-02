import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Calendar, User, Plus, Trash2, CloudCog } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import AnnouncementFilters from "./Filter";
import AttachOverlay from "./CreateAnnouncementOverlay";
import CreateAnnouncementPage from "./CreateAnnouncementPage";
import axiosInstance, { deleteAnnouncement } from "@/services/api/api";

export default function DivisionAnnouncementsPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editAnn, setEditAnn] = useState(null);
  const [activeFilters, setActiveFilters] = useState({});

  // React Query client for cache invalidation
  const queryClient = useQueryClient();

  // Overlays memoized to prevent unnecessary re-renders
  const CreateAnnouncementOverlay = useMemo(
    () => AttachOverlay(CreateAnnouncementPage),
    []
  );
  const EditAnnouncementOverlay = useMemo(
    () => AttachOverlay(CreateAnnouncementPage),
    []
  );

  const {
    data: announcements = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["divisionAnnouncements", activeFilters],
    queryFn: async () => {
      try {
        const res = await axiosInstance.get("/division-admin/announcements", {
          params: activeFilters
        });
        return res.data.allAnnouncements || [];
      } catch (err) {
        console.error("Error fetching announcements:", err);
        return [];
      }
    },
  });

  const handleFilterChange = (filters) => {
    setActiveFilters(filters);
  };
  const handleEdit = (announcement) => setEditAnn(announcement);

  // ✅ DELETE announcement handler

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?"))
      return;

    try {
      const res = await deleteAnnouncement(id);
      toast.success(res.message || "Announcement deleted successfully");
      queryClient.invalidateQueries(["divisionAnnouncements"]); // refresh list
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error(
        err.response?.data?.message || "Failed to delete announcement"
      );
    }
  };
  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex justify-between items-center"
        >
          <h1 className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tight">Broadcast Hub</h1>
          <Button
            className="bg-blue-600 hover:bg-blue-700 shadow-md cursor-pointer"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" /> Create Broadcast
          </Button>
        </motion.div>

        {/* Filters */}
        <AnnouncementFilters onFilterChange={handleFilterChange} />

        {/* Announcements List */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle>All Announcements</CardTitle>
            <CardDescription>
              Manage announcements for your division and lobbies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading ? (
                // Skeleton loading UI
                Array.from({ length: 3 }).map((_, idx) => (
                  <Card key={idx} className="overflow-hidden">
                    <CardContent className="p-4 space-y-3">
                      <Skeleton className="h-6 w-1/3 rounded-md" />
                      <Skeleton className="h-4 w-full rounded-md" />
                      <Skeleton className="h-4 w-2/3 rounded-md" />
                      <div className="flex gap-3">
                        <Skeleton className="h-4 w-20 rounded-md" />
                        <Skeleton className="h-4 w-20 rounded-md" />
                        <Skeleton className="h-4 w-20 rounded-md" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : isError ? (
                <p className="text-red-500">Failed to load announcements.</p>
              ) : (
                <AnimatePresence>
                  {announcements?.map((a) => (
                    <motion.div
                      key={a.announcementId || a.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="overflow-hidden shadow-sm hover:shadow-md transition rounded-xl">
                        <CardContent className="p-0">
                          <div className="flex flex-col md:flex-row">
                            <div className="p-4 flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h3 className="font-semibold text-lg">
                                  {a.title}
                                </h3>
                                <Badge variant={a.priority.toLowerCase()}>
                                  {a.priority}
                                </Badge>
                              </div>
                              <div 
                                className="text-gray-600 mb-4 whitespace-pre-wrap break-words line-clamp-3 prose prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: a.content }}
                              />
                              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                <div className="flex items-center">
                                  <Calendar className="h-4 w-4 mr-1" />
                                  {new Date(a.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}
                                </div>
                                <div className="flex items-center">
                                  <User className="h-4 w-4 mr-1" />
                                  {a.author || a.createdByName || "Unknown"}
                                </div>
                                <div className="flex items-center">
                                  <MessageSquare className="h-4 w-4 mr-1" />
                                  Status: {a.status || "Active"}
                                </div>
                              </div>
                            </div>
                            <div className="bg-gray-50 p-4 flex flex-row md:flex-col justify-end items-center gap-2 border-t md:border-t-0 md:border-l">
                              <Button variant="outline" size="sm" asChild>
                                <Link
                                  to={`/division-admin/announcements/${
                                    a.announcementId || a.id
                                  }`}
                                  className="cursor-pointer"
                                >
                                  View
                                </Link>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="cursor-pointer"
                                onClick={() => handleEdit(a)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                className="hover:bg-red-600 text-white"
                                onClick={() =>
                                  handleDelete(a.announcementId || a.id)
                                }
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overlay for Create Announcement */}
      <AnimatePresence>
        {isCreateOpen && (
          <CreateAnnouncementOverlay onClose={() => setIsCreateOpen(false)} />
        )}

        {/* Overlay for Edit Announcement */}
        {editAnn && (
          <EditAnnouncementOverlay
            onClose={() => setEditAnn(null)}
            defaultValues={{
              // include identifier so the overlay can call update instead of create
              announcementId: editAnn.announcementId || editAnn.id,
              title: editAnn.title,
              message: editAnn.content,
              priority: editAnn.priority,
              scope: "Division",
              targetDivision: editAnn.division,
              targetLobby: editAnn.lobby,
              rolesAllowedToView: editAnn.rolesAllowedToView,
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
