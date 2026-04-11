import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import InitiateCollectionModal from "./InitiateCollectionModal";
import BulkCollectionModal from "./BulkCollectionModal";
import { Search, FileText, CheckSquare, Clock } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const ITEMS_PER_PAGE = 10;

export default function BeneficiaryList({ requests, isLoading, totalMembers }) {
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  
  // Multi-select state
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  // Filter requests based on search
  const filteredRequests = requests?.filter(
    (req) => {
      const m = req.memberId;
      return m?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m?.hrmsId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m?.cmsId?.toLowerCase().includes(searchTerm.toLowerCase());
    }
  ) || [];

  // Pagination logic
  const totalPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedRequests = filteredRequests.slice(startIndex, endIndex);

  // Multi-select handlers - only projects with status 'verified_by_division_admin' can be selected for bulk
  const toggleMemberSelection = (member) => {
    if (member.currentStatus !== "verified_by_division_admin") return;
    
    setSelectedMembers((prev) =>
      prev.find((m) => m._id === member._id)
        ? prev.filter((m) => m._id !== member._id)
        : [...prev, member]
    );
  };

  const toggleSelectAll = () => {
    const verifiedOnPage = paginatedRequests.filter(r => r.currentStatus === "verified_by_division_admin");
    if (selectedMembers.length === verifiedOnPage.length && verifiedOnPage.length > 0) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers([...verifiedOnPage]);
    }
  };

  const isAllSelected = paginatedRequests.length > 0 && 
                       paginatedRequests.filter(r => r.currentStatus === "verified_by_division_admin").length > 0 &&
                       selectedMembers.length === paginatedRequests.filter(r => r.currentStatus === "verified_by_division_admin").length;
  
  const isSomeSelected = selectedMembers.length > 0;

  const handleBulkModalClose = () => {
    setIsBulkModalOpen(false);
    setSelectedMembers([]);
  };

  if (isLoading) {
    return (
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
             <Skeleton key={i} height={200} borderRadius="1rem" />
          ))}
       </div>
    );
  }

  const RequestCard = ({ req }) => {
    const formatCaseType = (type) => {
      const mapping = {
        sick: "Medical Assistance",
        death: "Demise of Member",
        removal: "Removal from Service",
        dismissed: "Dismissal from Service",
        spad: "SPAD Case Assistance",
      };
      return mapping[type?.toLowerCase()] || type || "General Case";
    };

    const m = req.memberId || {};
    const isChecked = selectedMembers.find((sm) => sm._id === req._id);
    const isVerified = req.currentStatus === "verified_by_division_admin";

    return (
      <Card 
        className={`group p-4 transition-all duration-300 relative overflow-hidden flex flex-col ${
          isChecked 
            ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-900/10 shadow-lg shadow-emerald-100" 
            : "hover:border-emerald-200 bg-white dark:bg-gray-800 shadow-sm border-gray-100"
        } ${!isVerified ? "bg-gray-50/50" : ""}`}
        onClick={() => isVerified && toggleMemberSelection(req)}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="flex flex-col gap-1 items-center">
             {isVerified ? (
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => toggleMemberSelection(req)}
                  onClick={(e) => e.stopPropagation()}
                />
             ) : (
                <div className="w-5 h-5 rounded border border-dashed border-gray-300 flex items-center justify-center bg-white shadow-inner">
                   <Clock className="w-3 h-3 text-gray-400" />
                </div>
             )}
          </div>
          <Avatar className={`w-12 h-12 transition-transform ${isChecked ? "scale-105 border-2 border-emerald-400" : ""}`}>
            <AvatarFallback className={`text-white font-black text-sm ${isVerified ? "bg-emerald-600 shadow-sm shadow-emerald-200" : "bg-gray-300"}`}>
              {m.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 pr-2">
            <div className="space-y-0.5">
              <p className="text-[7px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none mb-1">Name as per SFA</p>
              <p className={`font-extrabold truncate text-sm transition-colors ${
                isChecked ? "text-emerald-700" : "text-gray-900 dark:text-white"
              }`}>
                {m.name || "Unknown"}
              </p>
            </div>
            <div className="flex flex-col mt-0.5">
              <p className="text-[9px] uppercase font-black text-emerald-600/80 tracking-widest leading-none">
                {formatCaseType(req.caseType)}
              </p>
              <p className={`text-[8px] uppercase font-black tracking-[0.1em] mt-1 ${isVerified ? "text-emerald-500" : "text-gray-400"}`}>
                 {isVerified ? "READY TO INITIATE" : "PENDING VERIFICATION"}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mb-4 text-sm pl-8 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-400 tracking-widest text-[8px] uppercase">SFA ID:</span>
            <span className="font-mono text-[10px] font-black">{m.sfaId || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-400 tracking-widest text-[8px] uppercase">Lobby:</span>
            <span className="truncate text-[9px] font-extrabold uppercase text-gray-700">
               {m.headquarter?.name || "N/A"}
            </span>
          </div>
        </div>

        <Button
          onClick={(e) => {
            e.stopPropagation();
            setSelected(req);
          }}
          variant={isVerified ? "secondary" : "outline"}
          className={`w-full font-black text-[10px] uppercase tracking-tighter rounded-xl h-10 transition-all ${
            isVerified 
              ? "bg-white text-emerald-600 hover:bg-emerald-50 border-emerald-100 shadow-sm" 
              : "border-emerald-300 text-emerald-600 hover:bg-emerald-50"
          }`}
          size="sm"
        >
          {isVerified ? (
             <>
               <FileText className="w-3.5 h-3.5 mr-2" />
               Review Verification
             </>
          ) : (
             <>
                <CheckSquare className="w-3.5 h-3.5 mr-2" />
                Verify & Remark
             </>
          )}
        </Button>
      </Card>
    );
  };

  return (
    <>
      <div className="mb-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search beneficiaries by Name as per SFA, SFA ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 rounded-2xl border-gray-100 bg-white shadow-sm focus:ring-4 focus:ring-emerald-50 transition-all"
            />
          </div>
          <div className="flex items-center gap-3">
             <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 py-1 px-4 rounded-full font-black text-[10px] tracking-widest uppercase">
                {filteredRequests.length} Approved Instances
             </Badge>
          </div>
        </div>

        <div className="bg-emerald-50/40 border border-emerald-100/50 p-4 rounded-3xl flex items-center justify-between flex-wrap gap-4 shadow-sm">
           <div className="flex items-center gap-4 ml-2">
              <Checkbox
                id="bulk-sel"
                checked={isAllSelected}
                onCheckedChange={toggleSelectAll}
                className="w-5 h-5 rounded-md border-emerald-300 data-[state=checked]:bg-emerald-600"
              />
              <label htmlFor="bulk-sel" className="text-xs font-black text-emerald-800 uppercase tracking-widest cursor-pointer select-none">
                 {isAllSelected ? "Deselect All" : "Select All Ready"}
              </label>
           </div>
           
           {isSomeSelected && (
             <div className="flex items-center gap-4 animate-in fade-in zoom-in slide-in-from-right-4 duration-300">
                <span className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em] bg-white px-4 py-2 rounded-full shadow-inner border border-emerald-100">
                   {selectedMembers.length} Verified Ready
                </span>
                <Button 
                  onClick={() => setIsBulkModalOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase tracking-widest h-10 px-8 rounded-xl shadow-lg shadow-emerald-100 active:scale-95 transition-all"
                >
                   Initiate Group Collection
                </Button>
             </div>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {paginatedRequests.map((req) => (
          <RequestCard key={req._id} req={req} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-10">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                   onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                   className="cursor-pointer font-bold rounded-xl"
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, i) => (
                <PaginationItem key={i}>
                  <PaginationLink
                    onClick={() => setCurrentPage(i + 1)}
                    isActive={currentPage === i + 1}
                    className="cursor-pointer font-bold rounded-xl"
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext 
                   onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                   className="cursor-pointer font-bold rounded-xl"
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Modals */}
      <InitiateCollectionModal
        selected={selected}
        setSelected={setSelected}
        totalMembers={totalMembers}
      />
      
      <BulkCollectionModal
        isOpen={isBulkModalOpen}
        onClose={handleBulkModalClose}
        selectedMembers={selectedMembers}
        totalMembers={totalMembers}
      />
    </>
  );
}
