import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, User, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ViewAnnouncementOverlay({ announcement, onClose }) {
  if (!announcement) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/40 flex justify-center items-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-2xl"
      >
        <div className="relative bg-white rounded-2xl shadow-lg">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
          <Card className="rounded-2xl shadow-lg">
            <CardHeader>
              <CardTitle>{announcement.title}</CardTitle>
              <CardDescription>Details of the announcement</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700">{announcement.content}</p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" /> {announcement.date}
                </div>
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4" /> {announcement.author}
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" /> Status: {announcement.status}
                </div>
                <div className="flex items-center gap-1">
                  Priority: <span className="font-semibold">{announcement.priority}</span>
                </div>
                <div className="flex items-center gap-1">
                  Division: <span className="font-semibold">{announcement.division}</span>
                </div>
                <div className="flex items-center gap-1">
                  Lobby: <span className="font-semibold">{announcement.lobby}</span>
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  );
}
