import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useState } from "react";

export default function EditAnnouncementOverlay({ announcement, onClose, onSave }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: announcement.title,
    content: announcement.content,
    priority: announcement.priority,
    scope: announcement.scope || "Global",
    targetZone: announcement.targetZone || "",
    targetDivision: announcement.targetDivision || "",
    targetLobby: announcement.targetLobby || "",
    rolesAllowedToView: announcement.rolesAllowedToView || [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      console.log("Updated Announcement:", form);
      setLoading(false);
      onSave(form); // callback to update in parent state or API
      onClose();
    }, 1500);
  };

  const toggleRole = (role) => {
    setForm((prev) => {
      const roles = prev.rolesAllowedToView.includes(role)
        ? prev.rolesAllowedToView.filter((r) => r !== role)
        : [...prev.rolesAllowedToView, role];
      return { ...prev, rolesAllowedToView: roles };
    });
  };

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
        className="w-full max-w-3xl"
      >
        <div className="relative bg-white rounded-2xl shadow-lg">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
          <Card className="shadow-lg rounded-2xl">
            <CardHeader>
              <CardTitle>Edit Announcement</CardTitle>
              <CardDescription>Edit the details of this announcement</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium">Title</label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                {/* Content */}
                <div>
                  <label className="block text-sm font-medium">Content</label>
                  <Textarea
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    required
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium">Priority</label>
                  <Select
                    value={form.priority}
                    onValueChange={(v) => setForm({ ...form, priority: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Scope */}
                <div>
                  <label className="block text-sm font-medium">Scope</label>
                  <Select
                    value={form.scope}
                    onValueChange={(v) => setForm({ ...form, scope: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select scope" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Global">Global</SelectItem>
                      <SelectItem value="Zone">Zone</SelectItem>
                      <SelectItem value="Division">Division</SelectItem>
                      <SelectItem value="Lobby">Lobby</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Conditional Targets */}
                {form.scope === "Zone" && (
                  <Input
                    value={form.targetZone}
                    onChange={(e) => setForm({ ...form, targetZone: e.target.value })}
                    placeholder="Target Zone"
                  />
                )}
                {form.scope === "Division" && (
                  <Input
                    value={form.targetDivision}
                    onChange={(e) => setForm({ ...form, targetDivision: e.target.value })}
                    placeholder="Target Division"
                  />
                )}
                {form.scope === "Lobby" && (
                  <Input
                    value={form.targetLobby}
                    onChange={(e) => setForm({ ...form, targetLobby: e.target.value })}
                    placeholder="Target Lobby"
                  />
                )}

                {/* Roles Allowed */}
                <div>
                  <label className="block text-sm font-medium">Roles Allowed To View</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {["Super Admin", "Zone Admin", "Division Admin", "Lobby Admin", "Member"].map(
                      (role) => (
                        <Button
                          key={role}
                          variant={form.rolesAllowedToView.includes(role) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleRole(role)}
                        >
                          {role}
                        </Button>
                      )
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={loading}>
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  );
}
