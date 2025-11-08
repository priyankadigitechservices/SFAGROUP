import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { motion, AnimatePresence } from "framer-motion";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Loader2, User, Users, Trash2 } from "lucide-react";

export default function AssignCollectionCoordinatorToMember() {
  const queryClient = useQueryClient();
  const [selectedCoordinator, setSelectedCoordinator] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [expandedCoordinator, setExpandedCoordinator] = useState(null);
  const [coordinatorSearchQuery, setCoordinatorSearchQuery] = useState("");
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  // 🧠 Fetch coordinators (with their assigned members)
  const { data: coordinators } = useQuery({
    queryKey: ["collectionCoordinators"],
    queryFn: async () => {
      const res = await axiosInstance.get(
        "/lobby-admin/get-collection-coordinators"
      );
      return res.data.coordinators;
    },
  });

  // 🧠 Fetch only unassigned members
  const { data: members } = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      const res = await axiosInstance.get(
        "/lobby-admin/all-unassigned-members-with-collection-coordinator"
      );
      return res.data.members;
    },
  });

  // ✅ Assign mutation
  const assignMutation = useMutation({
    mutationFn: async ({ coordinatorId, memberIds }) => {
      await axiosInstance.post("/lobby-admin/assign-members-to-coordinator", {
        coordinatorId,
        memberIds,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collectionCoordinators"]);
      queryClient.invalidateQueries(["members"]);
      setSelectedCoordinator("");
      setSelectedMembers([]);
      toast.success("✅ Members assigned successfully!");
    },
    onError: () => toast.error("❌ Failed to assign members."),
  });

  // ❌ Unassign mutation
  const unassignMutation = useMutation({
    mutationFn: async (memberId) => {
      await axiosInstance.post("/lobby-admin/unassign-member", { memberId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collectionCoordinators"]);
      queryClient.invalidateQueries(["members"]);
      toast.success("✅ Member unassigned successfully!");
    },
    onError: () => toast.error("❌ Failed to unassign member."),
  });

  const handleAssign = () => {
    if (!selectedCoordinator || selectedMembers.length === 0) {
      toast.error("Please select a coordinator and at least one member.");
      return;
    }

    assignMutation.mutate({
      coordinatorId: selectedCoordinator,
      memberIds: selectedMembers,
    });
  };

  const handleUnassign = (memberId) => {
    unassignMutation.mutate(memberId);
  };

  // Filter coordinators and members based on search query
  const filteredCoordinators = coordinators?.filter(
    (coordinator) =>
      coordinator.name
        .toLowerCase()
        .includes(coordinatorSearchQuery.toLowerCase()) ||
      coordinator.email
        .toLowerCase()
        .includes(coordinatorSearchQuery.toLowerCase()) ||
      coordinator.sfaId
        ?.toLowerCase()
        .includes(coordinatorSearchQuery.toLowerCase())
  );

  const filteredMembers = members?.filter(
    (member) =>
      member.name.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.sfaId?.toLowerCase().includes(memberSearchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-8">
      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-3xl font-semibold mb-4 text-center"
      >
        Assign Collection Coordinators to Members
      </motion.h1>

      {/* Main grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Coordinators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5" /> Collection Coordinators
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Search Bar for Coordinators */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Search Coordinators by name, SFA ID, or email"
                  value={coordinatorSearchQuery}
                  onChange={(e) => setCoordinatorSearchQuery(e.target.value)}
                  className="border rounded-md px-4 py-2 w-full"
                />
              </div>
              <Select
                value={selectedCoordinator}
                onValueChange={setSelectedCoordinator}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Coordinator" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCoordinators?.map((coordinator) => (
                    <SelectItem key={coordinator._id} value={coordinator._id}>
                      {coordinator.sfaId} - {coordinator.name} (
                      {coordinator.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </motion.div>

        {/* Members List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="w-5 h-5" /> Members (Unassigned)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Search Bar for Members */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Search Members by name, SFA ID, or email"
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                  className="border rounded-md px-4 py-2 w-full"
                />
              </div>
              <ScrollArea className="h-80 rounded-md border">
                <div className="p-2 space-y-2">
                  <AnimatePresence>
                    {filteredMembers?.map((member) => (
                      <motion.div
                        key={member._id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        onClick={() =>
                          setSelectedMembers((prev) =>
                            prev.includes(member._id)
                              ? prev.filter((id) => id !== member._id)
                              : [...prev, member._id]
                          )
                        }
                        className={cn(
                          "cursor-pointer rounded-md px-3 py-2 border text-sm transition-all",
                          selectedMembers.includes(member._id)
                            ? "bg-primary text-white border-primary shadow-sm"
                            : "hover:bg-muted"
                        )}
                      >
                        <p className="font-medium">
                          {member.sfaId} - {member.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </motion.div>

        {/* Selected Members */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5" /> Selected Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80 rounded-md border">
                <div className="p-2 space-y-2">
                  <AnimatePresence>
                    {selectedMembers.map((memberId) => {
                      const member = members.find((m) => m._id === memberId);
                      return (
                        <motion.div
                          key={memberId}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="flex justify-between items-center rounded-md px-3 py-2 border bg-muted text-sm"
                        >
                          <div>
                            <p className="font-medium">
                              {member?.sfaId} - {member?.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {member?.email}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setSelectedMembers((prev) =>
                                prev.filter((id) => id !== memberId)
                              )
                            }
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </ScrollArea>

              <Separator className="my-4" />

              <Button
                className="w-full"
                onClick={handleAssign}
                disabled={assignMutation.isLoading}
              >
                {assignMutation.isLoading ? "Assigning..." : "Assign Members"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 🧩 Existing Assignments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <Card className="shadow-lg mt-8">
          <CardHeader>
            <CardTitle className="text-lg">
              Existing Coordinator–Member Assignments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[28rem] rounded-md border p-3">
              {coordinators?.map((coord) => (
                <div key={coord._id} className="mb-6 border-b pb-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-lg">{coord.name}</h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        {coord.email}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setExpandedCoordinator(
                          expandedCoordinator === coord._id ? null : coord._id
                        )
                      }
                    >
                      {expandedCoordinator === coord._id
                        ? "Collapse"
                        : "Expand"}
                    </Button>
                  </div>

                  {expandedCoordinator === coord._id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      {coord.assignedMembers?.length > 0 ? (
                        coord.assignedMembers.map((m) => (
                          <motion.div
                            key={m._id}
                            className="flex justify-between items-center border p-2 rounded mb-2 bg-muted/50"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <div>
                              <p className="font-medium">{m.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {m.email} — {m.sfaId || "No SFA ID"}
                              </p>
                            </div>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleUnassign(m._id)}
                              disabled={unassignMutation.isLoading}
                            >
                              Remove
                            </Button>
                          </motion.div>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground italic">
                          No members assigned.
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>
              ))}
            </ScrollArea>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
