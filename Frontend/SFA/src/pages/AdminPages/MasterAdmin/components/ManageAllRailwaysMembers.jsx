
import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Search, 
  Users, 
  Loader2, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  MapPin,
  Building,
  Layers,
  Phone,
  Mail,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "react-toastify";

const ManageAllRailwaysMembers = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalMembers: 0,
    limit: 15
  });

  const fetchMembers = async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/master-admin/get-all-members`,
        {
          params: {
            page,
            limit: pagination.limit,
            search
          },
          withCredentials: true
        }
      );

      if (response.data.success) {
        setMembers(response.data.data);
        setPagination({
          ...pagination,
          currentPage: response.data.currentPage,
          totalPages: response.data.totalPages,
          totalMembers: response.data.totalMembers
        });
      }
    } catch (error) {
      console.error("Error fetching members:", error);
      toast.error("Failed to load members data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchMembers(1);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchMembers(newPage);
    }
  };

  return (
    <Card className="w-full shadow-lg border-gray-200">
      <CardHeader className="bg-gray-50/50 border-b">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-900">All Railways Members Data</CardTitle>
              <p className="text-sm text-gray-500">Platform-wide membership registry across all divisions</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by Name, SFA ID, Phone..."
                className="pl-10 h-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-6">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex-1 min-w-[200px]">
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">Total Members</p>
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-blue-900">{pagination.totalMembers.toLocaleString()}</h3>
              <Users className="h-6 w-6 text-blue-300" />
            </div>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex-1 min-w-[200px]">
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Active Accounts</p>
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-indigo-900">{pagination.totalMembers.toLocaleString()}</h3>
              <TrendingUp className="h-6 w-6 text-indigo-300" />
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-6 py-4 font-semibold text-gray-700">Member Info</th>
                <th className="px-6 py-4 font-semibold text-gray-700 whitespace-nowrap">SFA ID</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Railway Unit</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Contact</th>
                <th className="px-6 py-4 font-semibold text-gray-700 text-center">Status</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
                      <p className="text-gray-500 font-medium font-inter">Loading members database...</p>
                    </div>
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center text-gray-500">
                    No members found matching your search.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900 uppercase">{member.name}</span>
                        <span className="text-xs text-gray-500 mt-0.5">{member.designation?.name || "No Designation"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 font-mono text-xs border-blue-200">
                        {member.sfaId || "PENDING"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs text-gray-600">
                          <MapPin className="h-3 w-3 text-red-400" />
                          <span className="font-medium text-gray-700">{member.railway_zone?.name || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                          <Building className="h-3 w-3 text-blue-400" />
                          <span>{member.division?.name || "N/A"}</span>
                          <span className="mx-1">•</span>
                          <Layers className="h-3 w-3 text-orange-400" />
                          <span>{member.hq?.name || "N/A"}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-xs">
                        <div className="flex items-center gap-1.5 overflow-hidden max-w-[180px]">
                          <Phone className="h-3 w-3 text-green-500" />
                          <span className="text-gray-700">{member.phone || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 overflow-hidden max-w-[180px]">
                          <Mail className="h-3 w-3 text-blue-500" />
                          <span className="text-gray-500 truncate">{member.email || "N/A"}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge className={member.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-red-100 text-red-700 hover:bg-red-200"}>
                        {member.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Calendar className="h-3 w-3" />
                        {member.createdAt ? new Date(member.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : "N/A"}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {!loading && members.length > 0 && (
          <div className="px-6 py-4 bg-gray-50/50 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-500">
              Showing <span className="font-semibold text-gray-700">{(pagination.currentPage - 1) * pagination.limit + 1}</span> to{" "}
              <span className="font-semibold text-gray-700">{Math.min(pagination.currentPage * pagination.limit, pagination.totalMembers)}</span> of{" "}
              <span className="font-semibold text-gray-700 uppercase">{pagination.totalMembers.toLocaleString()} members</span>
            </p>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>
              <div className="flex items-center gap-1 px-3 py-1 bg-white border rounded-md shadow-sm">
                <span className="text-sm font-semibold">{pagination.currentPage}</span>
                <span className="text-sm text-gray-400">/</span>
                <span className="text-sm text-gray-400">{pagination.totalPages}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ManageAllRailwaysMembers;
