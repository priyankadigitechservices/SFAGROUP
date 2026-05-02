import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Filter, Download, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useState, useEffect } from "react";
import axiosInstance from "@/services/api/api";

const AnnouncementFilters = ({ onFilterChange }) => {
  const [filters, setFilters] = useState({
    search: "",
    priority: "all",
    status: "all",
    division: "all",
    hq: "all",
  });

  const [hqs, setHqs] = useState([]);
  const [sisterDivisions, setSisterDivisions] = useState([]);

  useEffect(() => {
    const fetchSelectData = async () => {
      try {
        const [hqsRes, sistersRes] = await Promise.all([
          axiosInstance.get("/division-admin/hqs"),
          axiosInstance.get("/division-admin/division/sisters"),
        ]);
        setHqs(hqsRes.data.data || []);
        setSisterDivisions(sistersRes.data.sisters || []);
      } catch (err) {
        console.error("Error fetching filter data:", err);
      }
    };
    fetchSelectData();
  }, []);

  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    onFilterChange(filters);
  };

  return (
    <Card className="shadow-sm rounded-3xl border-slate-100 bg-white/80 backdrop-blur-md">
      <CardContent className="p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="grid gap-4 md:grid-cols-5"
        >
          {/* Search */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Search</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Title or message..."
                className="w-full pl-9"
                value={filters.search}
                onChange={(e) => handleChange("search", e.target.value)}
              />
            </div>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Priority</label>
            <Select
              value={filters.priority}
              onValueChange={(val) => handleChange("priority", val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Priorities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <Select
              value={filters.status}
              onValueChange={(val) => handleChange("status", val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Division */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Division</label>
            <Select
              value={filters.division}
              onValueChange={(val) => handleChange("division", val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Divisions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Divisions</SelectItem>
                {sisterDivisions.map((sd) => (
                  <SelectItem key={sd._id} value={sd._id}>
                    {sd.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Lobby (HQ) */}
          <div className="space-y-2">
            <label className="text-sm font-medium">HQ (Lobby)</label>
            <Select
              value={filters.hq}
              onValueChange={(val) => handleChange("hq", val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Lobbies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Lobbies</SelectItem>
                {hqs.map((hq) => (
                  <SelectItem key={hq._id} value={hq._id}>
                    {hq.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Filter + Export */}
        <div className="flex justify-end mt-4 space-x-2">
          <Button onClick={handleApply} className="shadow-sm bg-blue-600 hover:bg-blue-700 text-white">
            <Filter className="mr-2 h-4 w-4" />
            Apply
          </Button>
          <Button variant="outline" className="shadow-sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(AnnouncementFilters);