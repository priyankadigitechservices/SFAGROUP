import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { 
  FileText, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Loader2,
  Plus
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getMemberFinancialRequests } from "@/services/api/financialRequest.api";
import { format } from "date-fns";

export default function FinancialAidRequestHistory() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await getMemberFinancialRequests();
      setRequests(response.data || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load request history");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: {
        label: "Submitted",
        className: "bg-[#e0f7ff] text-[#00a3e0] border-[#b3e5fc]",
        icon: Clock,
      },
      hq_review: {
        label: "HQ Review",
        className: "bg-amber-50 text-amber-600 border-amber-100",
        icon: AlertCircle,
      },
      hq_approved: {
        label: "HQ Approved",
        className: "bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]",
        icon: CheckCircle,
      },
      hq_rejected: {
        label: "HQ Rejected",
        className: "bg-rose-50 text-rose-600 border-rose-100",
        icon: AlertCircle,
      },
      in_committee_review: {
        label: "Committee Review",
        className: "bg-indigo-50 text-indigo-600 border-indigo-100",
        icon: Clock,
      },
      committee_approved: {
        label: "Approved",
        className: "bg-emerald-50 text-emerald-600 border-emerald-100",
        icon: CheckCircle,
      },
      collection_initiated: {
        label: "Processing",
        className: "bg-teal-50 text-teal-600 border-teal-100",
        icon: CheckCircle,
      },
      completed: {
        label: "Finalized",
        className: "bg-slate-50 text-slate-500 border-slate-100",
        icon: CheckCircle,
      },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    const Icon = config.icon;

    return (
      <Badge variant="outline" className={`${config.className} rounded-sm px-3 py-1 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest shadow-sm`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8 text-center py-32">
        <Loader2 className="h-10 w-10 animate-spin text-[#1a3a6b] mx-auto mb-4" />
        <p className="text-[10px] font-bold tracking-wider text-[#8ba3c7]">Loading your requests...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-8 max-w-6xl animate-fadeIn pb-32">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12 border-b border-[#d0daea] pb-10">
        <div className="flex items-center gap-5">
           <div className="w-1.5 h-16 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
              <div className="flex items-center gap-3 mb-2">
                 <FileText className="h-7 w-7 text-[#1a3a6b]" />
                 <h1 className="text-2xl sm:text-3xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">
                   Financial Aid Request History
                 </h1>
              </div>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-0 sm:pl-1">
                Track and view all your submitted help requests and audit statuses.
              </p>
           </div>
        </div>
        <Button
          onClick={() => navigate("/member/financial-aid-request")}
          className="bg-[#1a3a6b] hover:bg-[#1e235a] text-white rounded-sm px-8 h-12 font-black uppercase text-[11px] tracking-widest shadow-lg shadow-indigo-100 flex items-center gap-2 shrink-0"
        >
          <FileText className="h-4 w-4" />
          Initiate New Request
        </Button>
      </div>

      {/* ── Requests Feed ── */}
      {requests.length === 0 ? (
        <Card className="border border-dashed border-[#d0daea] rounded-sm bg-[#fafbfe] shadow-none py-32 text-center">
          <CardContent>
            <div className="w-20 h-20 bg-white border border-[#d0daea] rounded-sm flex items-center justify-center mx-auto mb-6">
               <FileText className="h-10 w-10 text-slate-200" />
            </div>
            <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight mb-2">Registry Empty</h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-10">You have no active or historical financial aid filings in the ledger.</p>
            <Button
              onClick={() => navigate("/member/financial-aid-request")}
              variant="outline"
              className="rounded-sm border-[#d0daea] text-[#1a3a6b] font-black uppercase text-[11px] tracking-widest px-10 h-11"
            >
              File First Assistance Request
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {requests.map((request) => (
            <Card
              key={request._id}
              className="rounded-sm border border-[#d0daea] shadow-md hover:border-[#1a3a6b] transition-all bg-white overflow-hidden group relative"
            >
              {/* Left Accent Strip */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#d0daea] group-hover:bg-orange-500 transition-colors" />

              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-4">
                       <div className="p-2 bg-[#f0f4fa] rounded-sm">
                          <Calendar className="h-5 w-5 text-[#1a3a6b]" />
                       </div>
                       <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">
                          {request.requestMonth} {request.requestYear}
                       </h3>
                    </div>

                    <p className="text-[12px] font-bold text-slate-600 leading-relaxed uppercase tracking-wide mb-6 bg-slate-50 p-4 border border-slate-100 rounded-sm italic">
                      "{request.briefDescription || "No specific description provided in filing."}"
                    </p>

                    <div className="flex items-center gap-6">
                       <div className="flex items-center gap-2 opacity-50">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.15em]">
                             Submitted: {format(new Date(request.submittedAt || request.createdAt), "MMM d, yyyy").toUpperCase()}
                          </span>
                       </div>
                       
                       {request.caseType && (
                         <div className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{request.caseType.replace(/_/g, " ")} CASE</span>
                         </div>
                       )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-10 min-w-[140px] shrink-0 w-full sm:w-auto mt-4 sm:mt-0">
                    {getStatusBadge(request.currentStatus)}
                    
                    <Button
                      variant="outline"
                      className="rounded-sm border-[#d0daea] h-10 px-6 font-black uppercase text-[10px] tracking-widest text-[#1a3a6b] hover:bg-[#1a3a6b] hover:text-white transition-all shadow-sm flex items-center gap-2 w-full sm:w-auto"
                      onClick={() => navigate(`/member/financial-aid-request/${request._id}`)}
                    >
                      <Eye className="h-4 w-4" />
                      View Filing
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
