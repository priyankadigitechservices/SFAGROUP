import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Plus,
  Calendar,
  User,
  MessageSquare,
  Archive,
} from "lucide-react";

// Overlay Components
import CreateAnnouncementOverlay from "./CreateAnnouncementOverlay";
import ViewAnnouncementOverlay from "./ViewAnnouncementOverlay";
import EditAnnouncementOverlay from "./EditAnnouncementOverlay";
import DeleteAnnouncementOverlay from "./DeleteAnnouncementOverlay";

export default function DivisionAnnouncementsPage() {
  const [loading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState([]);

  // Overlay States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewAnn, setViewAnn] = useState(null);
  const [editAnn, setEditAnn] = useState(null);
  const [deleteAnn, setDeleteAnn] = useState(null);

  // Load announcements (simulate API)
  useEffect(() => {
    setTimeout(() => {
      setAnnouncements([
        {
          id: "ANN-2023-001",
          title: "Division Safety Drill",
          content: "Mandatory safety drill for all division staff.",
          date: "2023-05-10",
          author: "Division Admin",
          priority: "High",
          status: "Active",
        },
        {
          id: "ANN-2023-002",
          title: "Technical Workshop",
          content: "A technical upskilling workshop will be held next week.",
          date: "2023-05-12",
          author: "Division Admin",
          priority: "Medium",
          status: "Scheduled",
        },
      ]);
      setLoading(false);
    }, 1500);
  }, []);

  // Handlers for CRUD actions
  const handleDelete = (id) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const handleEdit = (updatedAnn) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === updatedAnn.id ? updatedAnn : a))
    );
  };

  return (
    <main className="flex-1 p-4 md:p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex justify-between items-center"
      >
        <h1 className="text-2xl font-bold">Division Announcements</h1>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Create Announcement
        </Button>
      </motion.div>

      {/* Announcements List */}
      <Card className="shadow-md rounded-2xl">
        <CardHeader>
          <CardTitle>All Announcements</CardTitle>
          <CardDescription>Manage your division announcements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading
              ? Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-24 w-full rounded-md" />
                ))
              : announcements.map((a) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Card className="overflow-hidden shadow-sm hover:shadow-md transition rounded-xl flex justify-between items-center">
                      <div className="p-4 flex-1">
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-semibold text-lg">{a.title}</h3>
                          <Badge
                            variant={
                              a.priority === "High"
                                ? "destructive"
                                : a.priority === "Medium"
                                ? "default"
                                : "outline"
                            }
                          >
                            {a.priority}
                          </Badge>
                        </div>
                        <p className="text-gray-600">{a.content}</p>
                        <div className="flex gap-4 text-sm text-gray-500 mt-2">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" /> {a.date}
                          </div>
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-1" /> {a.author}
                          </div>
                          <div className="flex items-center">
                            <MessageSquare className="h-4 w-4 mr-1" /> {a.status}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 p-4 border-l">
                        <Button size="sm" onClick={() => setViewAnn(a)}>
                          View
                        </Button>
                        <Button size="sm" onClick={() => setEditAnn(a)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteAnn(a)}
                        >
                          Delete
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                ))}
          </div>
        </CardContent>
      </Card>

      {/* Overlays */}
      <AnimatePresence>
        {isCreateOpen && (
          <CreateAnnouncementOverlay onClose={() => setIsCreateOpen(false)} />
        )}
        {viewAnn && (
          <ViewAnnouncementOverlay
            announcement={viewAnn}
            onClose={() => setViewAnn(null)}
          />
        )}
        {editAnn && (
          <EditAnnouncementOverlay
            announcement={editAnn}
            onClose={() => setEditAnn(null)}
            onSave={handleEdit}
          />
        )}
        {deleteAnn && (
          <DeleteAnnouncementOverlay
            announcement={deleteAnn}
            onClose={() => setDeleteAnn(null)}
            onDelete={handleDelete}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
