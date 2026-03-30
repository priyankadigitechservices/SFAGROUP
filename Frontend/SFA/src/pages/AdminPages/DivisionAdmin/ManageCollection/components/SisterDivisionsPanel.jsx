import { useState, useEffect } from "react";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { 
  Users, 
  UserPlus, 
  Check, 
  X, 
  MapPin, 
  ShieldCheck, 
  Search,
  Loader2,
  GitBranch,
  ArrowRightLeft
} from "lucide-react";

export default function SisterDivisionsPanel() {
  const [sisters, setSisters] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [allDivisions, setAllDivisions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [sistersRes, requestsRes, allDivsRes] = await Promise.all([
        axiosInstance.get("/division-admin/division/sisters"),
        axiosInstance.get("/division-admin/sister-requests/received"),
        axiosInstance.get("/division-admin/divisions/all")
      ]);

      setSisters(sistersRes.data.data || []);
      setReceivedRequests(requestsRes.data.data || []);
      setAllDivisions(allDivsRes.data.data || []);
    } catch (error) {
      console.error("Error fetching sister division data:", error);
      toast.error("Failed to load division partnership data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendRequest = async (toDivisionId) => {
    try {
      await axiosInstance.post(`/division-admin/sister-request/${toDivisionId}`);
      toast.success("Sisterhood request sent successfully");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send request");
    }
  };

  const handleResponse = async (requestId, decision) => {
    try {
      await axiosInstance.put(`/division-admin/sister-request/${requestId}/respond`, { decision });
      toast.success(`Request ${decision} successfully`);
      fetchData();
    } catch (error) {
      toast.error("Failed to process request");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* RECEIVED REQUESTS SECTION */}
      {receivedRequests.length > 0 && (
        <Card className="border-2 border-indigo-100 dark:border-indigo-900 shadow-xl overflow-hidden bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-900">
           <CardHeader className="bg-indigo-600 text-white py-4">
              <div className="flex items-center gap-3">
                 <div className="bg-white/20 p-2 rounded-lg">
                    <ArrowRightLeft className="w-5 h-5" />
                 </div>
                 <div>
                    <CardTitle className="text-lg">Incoming Sisterhood Requests</CardTitle>
                    <CardDescription className="text-indigo-100 text-xs mt-0.5">Other divisions want to partner for joint collections</CardDescription>
                 </div>
              </div>
           </CardHeader>
           <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {receivedRequests.map((req) => (
                <Card key={req._id} className="p-4 border-dashed border-2 hover:border-indigo-400 transition-all bg-white dark:bg-gray-800">
                   <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-black">
                         {req.fromDivision?.code?.[0] || "D"}
                      </div>
                      <div>
                         <p className="font-bold text-gray-900 dark:text-white uppercase leading-none">{req.fromDivision?.name}</p>
                         <p className="text-[10px] text-gray-500 font-mono mt-1 tracking-widest">{req.fromDivision?.numericCode}</p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                       <Button 
                         variant="default" 
                         size="sm" 
                         className="flex-1 bg-indigo-600"
                         onClick={() => handleResponse(req._id, "accepted")}
                        >
                          <Check className="w-4 h-4 mr-1" /> Accept
                       </Button>
                       <Button 
                         variant="outline" 
                         size="sm" 
                         className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                         onClick={() => handleResponse(req._id, "rejected")}
                        >
                          <X className="w-4 h-4 mr-1" /> Reject
                       </Button>
                   </div>
                </Card>
              ))}
           </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ACTIVE SISTER DIVISIONS */}
        <div className="lg:col-span-2 space-y-6">
           <Card className="border shadow-lg">
              <CardHeader className="border-b bg-gray-50/50">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <GitBranch className="w-6 h-6 text-emerald-600" />
                       <CardTitle className="text-xl">Active Sister Divisions</CardTitle>
                    </div>
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 font-black">
                       {sisters.length} PARTNERS
                    </Badge>
                 </div>
              </CardHeader>
              <CardContent className="p-6">
                 {sisters.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed rounded-3xl">
                       <Users className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                       <h3 className="text-lg font-bold text-gray-400">No Sister Divisions Yet</h3>
                       <p className="text-sm text-gray-400 max-w-xs mx-auto">Invite neighboring divisions to partner for joint collections and administrative synergy.</p>
                    </div>
                 ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {sisters.map((sis) => (
                          <div key={sis._id} className="flex items-center justify-between p-4 rounded-2xl border-2 border-emerald-50 bg-emerald-50/20 hover:border-emerald-200 transition-all group">
                             <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-600 rounded-xl shadow-lg shadow-emerald-100 group-hover:scale-110 transition-transform">
                                   <MapPin className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex flex-col">
                                   <span className="font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">{sis.name}</span>
                                   <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{sis.code}</span>
                                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                      <span className="text-[10px] font-bold text-gray-400 font-mono tracking-tighter">ID: {sis.numericCode}</span>
                                   </div>
                                </div>
                             </div>
                             <Badge className="bg-emerald-600 text-white border-0 py-0.5 px-3 rounded-full text-[9px] font-black uppercase tracking-widest">
                                <ShieldCheck className="w-2.5 h-2.5 mr-1" /> Active
                             </Badge>
                          </div>
                       ))}
                    </div>
                 )}
              </CardContent>
           </Card>
        </div>

        {/* DISCOVER & INVITE */}
        <div className="lg:col-span-1">
           <Card className="border shadow-lg sticky top-6">
              <CardHeader className="bg-gray-50/50 border-b">
                 <CardTitle className="text-lg flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-blue-600" /> Discover Partners
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input 
                      placeholder="Search railway divisions..." 
                      className="pl-10 text-xs"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                 </div>
                 <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {allDivisions
                      .filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()) && !sisters.some(s => s._id === d._id))
                      .map((div) => (
                       <div key={div._id} className="flex items-center justify-between p-3 rounded-xl border hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <div className="flex flex-col">
                             <span className="font-bold text-xs text-gray-900 dark:text-gray-100 uppercase">{div.name}</span>
                             <span className="text-[9px] text-gray-400 font-mono">{div.numericCode}</span>
                          </div>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => handleSendRequest(div._id)}
                          >
                             Invite
                          </Button>
                       </div>
                    ))}
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
