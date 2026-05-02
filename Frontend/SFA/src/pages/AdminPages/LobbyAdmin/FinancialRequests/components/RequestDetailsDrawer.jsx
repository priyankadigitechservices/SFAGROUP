import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  Calendar,
  User,
  Download,
  FileImage,
  Clock,
  FileCheck,
  Users,
  CheckCircle,
  Maximize2,
  ShieldCheck,
  ArrowRight
} from "lucide-react";
import { useState } from "react";
import DocumentViewerModal from "@/components/DocumentViewerModal";
import { cn } from "@/lib/utils";

export default function RequestDetailsDrawer({ open, onClose, request }) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!request) return null;

  // Compile all documents for the gallery
  const allDocuments = [];
  if (request.paySlipFile) {
    allDocuments.push({ 
        label: "Pay Slip", 
        url: request.paySlipFile, 
        category: "Payroll",
        isPDF: request.paySlipFile?.toLowerCase().split('?')[0].endsWith('.pdf')
    });
  }
  if (request.caseSpecificDocuments) {
    request.caseSpecificDocuments.forEach((doc, idx) => {
      allDocuments.push({ 
        label: doc.category?.replace(/_/g, ' ') || `Document ${idx + 1}`, 
        url: doc.documentPath,
        category: doc.category,
        isPDF: doc.documentPath?.toLowerCase().split('?')[0].endsWith('.pdf')
      });
    });
  }
  if (request.statusDetails) {
    request.statusDetails.forEach((status, idx) => {
      if (status.relatedDocument) {
        allDocuments.push({
          label: `Status Document ${idx + 1}`,
          url: status.relatedDocument,
          category: "Status Detail",
          isPDF: status.relatedDocument?.toLowerCase().split('?')[0].endsWith('.pdf')
        });
      }
    });
  }
  if (request.additionalDocuments) {
    request.additionalDocuments.forEach((doc, idx) => {
      allDocuments.push({
        label: doc.documentName || `Additional Doc ${idx + 1}`,
        url: doc.documentPath,
        category: "Additional",
        isPDF: doc.documentPath?.toLowerCase().split('?')[0].endsWith('.pdf')
      });
    });
  }

  const openViewer = (url) => {
    const idx = allDocuments.findIndex(d => d.url === url);
    setCurrentIndex(idx !== -1 ? idx : 0);
    setViewerOpen(true);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      approved: "bg-emerald-50 text-emerald-600 border-emerald-100",
      pending: "bg-amber-50 text-amber-600 border-amber-100",
      rejected: "bg-rose-50 text-rose-600 border-rose-100",
    };
    return (
      <Badge className={cn("rounded-sm font-semibold text-[11px] px-3 h-6", statusMap[status?.toLowerCase()] || "bg-slate-50 text-slate-600")}>
        {status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase() || "Unknown"}
      </Badge>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-xl md:max-w-2xl overflow-y-auto p-0 bg-[#FDFDFF] border-l border-[#e8edf5]">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#e8edf5] px-8 py-6 shadow-sm">
          <SheetHeader>
            <div className="flex items-center gap-4">
              <div className="bg-[#1a3a6b] p-2.5 rounded-sm border border-[#e8edf5] shadow-sm">
                 <FileText className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <SheetTitle className="text-xl font-bold text-[#1a3a6b] tracking-tight leading-none">
                  Request Details
                </SheetTitle>
                <SheetDescription className="text-[12px] font-medium text-slate-500 mt-1">
                  Full details and attached documents for this financial request
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>
        </div>

        {/* Content */}
        <div className="px-8 py-8 space-y-10">
          {/* Status Badge */}
          <div className="flex items-center justify-between bg-slate-50 border border-[#e8edf5] p-4 rounded-sm">
            <span className="text-[12px] font-semibold text-slate-500">
              Current Status
            </span>
            {getStatusBadge(request.currentStatus)}
          </div>

          {/* Request Period */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-1 h-3.5 bg-orange-500 rounded-full" />
              <h3 className="text-[12px] font-bold text-[#1a3a6b]">
                Request Period
              </h3>
            </div>
            <div className="bg-white border border-[#e8edf5] p-5 rounded-sm flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                 <Calendar className="h-4 w-4 text-slate-400" />
                 <p className="text-[13px] font-bold text-[#1a3a6b] capitalize">
                    {request.requestMonth} {request.requestYear}
                 </p>
              </div>
              {request.caseType && (
                <Badge className="bg-[#1a3a6b] text-white rounded-sm font-semibold text-[11px] px-2 h-5 capitalize">
                  {request.caseType.replace(/_/g, ' ')}
                </Badge>
              )}
            </div>
          </div>

          {/* Member Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-1 h-3.5 bg-orange-500 rounded-full" />
              <h3 className="text-[12px] font-bold text-[#1a3a6b]">
                Member Information
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-[#e8edf5] p-5 rounded-sm shadow-sm space-y-1">
                 <span className="text-[11px] font-medium text-slate-500 block">Name</span>
                 <span className="text-[13px] font-bold text-[#1a3a6b] block">{request.memberName}</span>
              </div>
              <div className="bg-white border border-[#e8edf5] p-5 rounded-sm shadow-sm space-y-1">
                 <span className="text-[11px] font-medium text-slate-500 block">CMS ID</span>
                 <span className="text-[13px] font-bold text-[#1a3a6b] block tabular-nums">{request.memberCMSID}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-1 h-3.5 bg-orange-500 rounded-full" />
              <h3 className="text-[12px] font-bold text-[#1a3a6b]">
                Request Description
              </h3>
            </div>
            <div className="text-[13px] font-medium text-slate-700 leading-relaxed bg-slate-50 p-6 rounded-sm border border-[#e8edf5] shadow-sm">
              {request.briefDescription}
            </div>
          </div>

          {/* Case-Specific Documents */}
          {request.caseSpecificDocuments && request.caseSpecificDocuments.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-1 h-3.5 bg-orange-500 rounded-full" />
                <h3 className="text-[12px] font-bold text-[#1a3a6b]">
                  Supporting Documents ({request.caseSpecificDocuments.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {request.caseSpecificDocuments.map((doc, index) => (
                  <button
                    key={index}
                    onClick={() => openViewer(doc.documentPath)}
                    className="flex items-center justify-between p-4 bg-white border border-[#e8edf5] rounded-sm hover:border-[#1a3a6b] hover:bg-slate-50 transition-all group shadow-sm"
                  >
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="bg-slate-50 p-2 rounded-sm group-hover:bg-white transition-colors">
                         <FileText className="h-4 w-4 text-[#1a3a6b]" />
                      </div>
                      <div className="text-left overflow-hidden">
                        <p className="text-[12px] font-semibold text-[#1a3a6b] truncate capitalize">
                          {doc.category?.replace(/_/g, ' ') || `Document ${index + 1}`}
                        </p>
                      </div>
                    </div>
                    <Maximize2 className="h-3.5 w-3.5 text-slate-400 group-hover:text-orange-500 transition-colors shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Self-Declarations */}
          {request.selfDeclarations && request.selfDeclarations.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-1 h-3.5 bg-orange-500 rounded-full" />
                <h3 className="text-[12px] font-bold text-[#1a3a6b]">
                  Declarations
                </h3>
              </div>
              <div className="space-y-3">
                {request.selfDeclarations.map((declaration, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 bg-emerald-50 border border-emerald-100 rounded-sm"
                  >
                    <div className="bg-white p-1.5 rounded-sm border border-emerald-100 shadow-sm">
                       <CheckCircle className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[12px] font-semibold text-emerald-800 capitalize">
                        {declaration.declarationType?.replace(/_/g, ' ')}
                      </p>
                      {declaration.acceptedAt && (
                        <p className="text-[11px] font-medium text-emerald-600 mt-0.5">
                          Accepted on {formatDate(declaration.acceptedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pay Slip */}
          {request.paySlipFile && (
            <div className="space-y-4">
               <div className="flex items-center gap-3">
                  <div className="w-1 h-3.5 bg-orange-500 rounded-full" />
                  <h3 className="text-[12px] font-bold text-[#1a3a6b]">
                    Pay Slip
                  </h3>
               </div>
               <Button
                onClick={() => openViewer(request.paySlipFile)}
                className="w-full flex items-center justify-between h-12 bg-white border border-[#1a3a6b] text-[#1a3a6b] font-semibold text-[12px] rounded-sm hover:bg-[#1a3a6b] hover:text-white transition-all shadow-sm px-6"
              >
                <div className="flex items-center gap-3">
                   <FileCheck className="h-4 w-4" />
                   View Pay Slip Document
                </div>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Committee Reviews */}
          {request.committeeReviews && request.committeeReviews.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-1 h-3.5 bg-orange-500 rounded-full" />
                <h3 className="text-[12px] font-bold text-[#1a3a6b]">
                  Committee Reviews ({request.committeeReviews.length})
                </h3>
              </div>
              <div className="space-y-3">
                {request.committeeReviews.map((review, index) => (
                  <div key={index} className="bg-white border border-[#e8edf5] p-5 rounded-sm shadow-sm hover:border-slate-300 transition-colors group">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="bg-slate-50 p-2 rounded-sm border border-[#e8edf5]">
                           <User className="h-4 w-4 text-slate-500" />
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-[#1a3a6b] leading-none">
                            {review.memberName}
                          </p>
                          <p className="text-[11px] font-medium text-slate-500 mt-1 capitalize">
                            {review.memberDesignation || "Committee Member"}
                          </p>
                        </div>
                      </div>
                      <Badge
                        className={cn(
                          "rounded-sm font-semibold text-[11px] px-2.5 h-6 capitalize",
                          review.decision === "approved" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : review.decision === "rejected" ? "bg-rose-50 text-rose-600 border-rose-100" : "bg-amber-50 text-amber-600 border-amber-100"
                        )}
                      >
                        {review.decision}
                      </Badge>
                    </div>
                    {review.finalComment && review.isLocked && (
                      <div className="bg-slate-50 p-4 border-l-2 border-orange-500 rounded-r-sm">
                         <p className="text-[12px] font-medium text-slate-700 leading-relaxed">
                            {review.finalComment}
                         </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submission Date */}
          <div className="bg-slate-50 rounded-sm p-5 border border-[#e8edf5] shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <div className="flex items-center gap-3">
                 <Clock className="h-4 w-4" />
                 <span className="text-[12px] font-semibold">
                   Submitted On
                 </span>
              </div>
              <span className="text-[12px] font-bold tabular-nums text-[#1a3a6b]">
                 {formatDate(request.submittedAt)}
              </span>
            </div>
          </div>
        </div>
      </SheetContent>

      <DocumentViewerModal
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        documents={allDocuments}
        initialIndex={currentIndex}
      />
    </Sheet>
  );
}
