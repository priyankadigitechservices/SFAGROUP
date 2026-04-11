import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import EditAmountModal from "./EditAmountModal";
import ScrapCollectionModal from "./ScrapCollectionModal";
import { deleteCollection } from "@/services/api/collection.api.jsx";
import { Wallet, Edit, Trash2, Clock, TrendingUp, CheckCircle, XCircle, Calendar, AlertTriangle } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { format } from "date-fns";
import { toast } from "react-toastify";

const ITEMS_PER_PAGE = 6;

export default function ActiveCollections({ data, isLoading }) {
  const queryClient = useQueryClient();
  const [edit, setEdit] = useState(null);
  const [scrap, setScrap] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // collection to delete
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCollection(id),
    onSuccess: () => {
      toast.success("Collection deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to delete collection");
    },
  });

  // Filter collections by status (exclude scrapped - they have their own tab)
  const filteredCollections = data?.filter((c) => {
    // Always exclude scrapped collections from this tab
    if (c.status === "scrapped") return false;
    
    if (statusFilter === "all") return true;
    return c.status === statusFilter;
  }) || [];

  // Pagination logic
  const totalPages = Math.ceil(filteredCollections.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedCollections = filteredCollections.slice(startIndex, endIndex);

  // Reset to page 1 when filter changes
  const handleFilterChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Get case type badge colors
  const getCaseConfig = (type) => {
    switch (type?.toLowerCase()) {
      case "death":
        return "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300 border-rose-200";
      case "sick":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 border-amber-200";
      case "removal":
      case "dismissed":
        return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-red-200";
      case "spad":
        return "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 border-indigo-200";
      default:
        return "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 border-blue-100";
    }
  };

  // Get status badge variant and icon
  const getStatusConfig = (status) => {
    switch (status) {
      case "active":
        return {
          variant: "default",
          className: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
          icon: <CheckCircle className="w-3 h-3" />,
        };
      case "scrapped":
        return {
          variant: "destructive",
          className: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
          icon: <XCircle className="w-3 h-3" />,
        };
      case "completed":
        return {
          variant: "secondary",
          className: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
          icon: <CheckCircle className="w-3 h-3" />,
        };
      default:
        return {
          variant: "outline",
          className: "",
          icon: <Clock className="w-3 h-3" />,
        };
    }
  };

  // Skeleton Loader
  if (isLoading) {
    return (
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
        <div className="mb-6">
          <Skeleton height={40} className="mb-4" borderRadius="0.5rem" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <Skeleton circle width={48} height={48} />
                <div className="flex-1">
                  <Skeleton width="70%" height={20} />
                  <Skeleton width="50%" height={16} className="mt-1" />
                </div>
              </div>
              <Skeleton height={16} className="mb-2" />
              <Skeleton height={16} className="mb-4" />
              <div className="flex gap-2">
                <Skeleton height={36} className="flex-1" borderRadius="0.375rem" />
                <Skeleton height={36} className="flex-1" borderRadius="0.375rem" />
              </div>
            </Card>
          ))}
        </div>
      </Card>
    );
  }

  // Empty State
  if (!data || data.length === 0) {
    return (
      <Card className="p-12 text-center bg-white dark:bg-gray-800 shadow-lg">
        <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No active beneficiary cases
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Start by initiating a beneficiary case
        </p>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
        {/* Header with Filter */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-6 h-6 text-blue-600" />
              Beneficiary Cases
            </h2>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Filter:</span>
              <Select value={statusFilter} onValueChange={handleFilterChange}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
              {filteredCollections.length} {filteredCollections.length === 1 ? "beneficiary case" : "beneficiary cases"}
            </span>
          </div>
        </div>

        {/* No Results */}
        {filteredCollections.length === 0 ? (
          <div className="text-center py-12">
            <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
              No Beneficiary Cases Found
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              No collections match the selected filter
            </p>
          </div>
        ) : (
          <>
            {/* Collection Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {paginatedCollections.map((c, index) => {
                const statusConfig = getStatusConfig(c.status);
                return (
                  <Card
                    key={c._id}
                    className="p-5 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-600 group"
                    style={{
                      animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`,
                    }}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Avatar className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600">
                          <AvatarFallback className="text-white font-semibold">
                            {(c.beneficiaryId?.name || "NA").split(" ").map((n) => n[0] || "").join("").toUpperCase().slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {c.beneficiaryId?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Beneficiary
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge className={`${statusConfig.className} flex items-center gap-1 capitalize`}>
                          {statusConfig.icon}
                          {c.status}
                        </Badge>
                        {c.caseType && (
                          <Badge variant="outline" className={`${getCaseConfig(c.caseType)} uppercase text-[9px] font-extrabold tracking-tighter`}>
                            {c.caseType}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-300 mb-1">Aid Amount</p>
                          <p className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-1">
                            ₹{c.amount?.toLocaleString()}
                            {c.versionHistory && c.versionHistory.length > 0 && (
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-2 mb-3 text-xs text-gray-600 dark:text-gray-300">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span className="font-medium">Created:</span>
                      </div>
                      <div className="text-right">
                        {c.createdAt ? format(new Date(c.createdAt), "MMM dd, yyyy") : "N/A"}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span className="font-medium">Updated:</span>
                      </div>
                      <div className="text-right">
                        {c.updatedAt ? format(new Date(c.updatedAt), "MMM dd, yyyy") : "N/A"}
                      </div>
                    </div>

                    {/* Version History Indicator */}
                    {c.versionHistory && c.versionHistory.length > 0 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {c.versionHistory.length} {c.versionHistory.length === 1 ? "revision" : "revisions"}
                      </div>
                    )}

                    {/* Internal Remarks */}
                    {c.internalRemark && (
                      <div className="mb-4 p-3 bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-blue-500 rounded-r-lg">
                        <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                          <Edit className="w-3 h-3" /> Internal Remark
                        </p>
                        <p className="text-xs text-gray-700 dark:text-gray-300 italic">
                          "{c.internalRemark}"
                        </p>
                      </div>
                    )}

                    {/* Case Reason */}
                    {c.reason && (
                      <div className="mb-4">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Case Description
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                          {c.reason}
                        </p>
                      </div>
                    )}

                    {/* Reason (if scrapped) */}
                    {c.status === "scrapped" && c.reason && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-3">
                        <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-1">Scrap Reason:</p>
                        <p className="text-xs text-red-600 dark:text-red-300">{c.reason}</p>
                      </div>
                    )}

                    {/* Actions */}
                    {c.status === "active" && (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => setEdit(c)}
                          variant="outline"
                          size="sm"
                          className="flex-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-400 transition-all"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setScrap(c)}
                          className="flex-1 hover:bg-red-700 transition-all"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Scrap
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(c)}
                          className="px-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                          title="Permanently delete"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </Button>
                      </div>
                    )}

                    {/* Completed: delete only */}
                    {c.status === "completed" && (
                      <div className="flex justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(c)}
                          className="px-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                          title="Permanently delete"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </Button>
                      </div>
                    )}

                  </Card>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination className="mt-6">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>

                  {[...Array(totalPages)].map((_, i) => {
                    const page = i + 1;
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={() => setCurrentPage(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return (
                        <PaginationItem key={page}>
                          <span className="px-2">...</span>
                        </PaginationItem>
                      );
                    }
                    return null;
                  })}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        )}
      </Card>

      <EditAmountModal selected={edit} setSelected={setEdit} />
      <ScrapCollectionModal selected={scrap} setSelected={setScrap} />

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-red-100 dark:border-red-900/50 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Delete Beneficiary Case?</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                This will <span className="font-semibold text-red-600">permanently delete</span> the collection for
              </p>
              <p className="font-bold text-gray-800 dark:text-gray-200 mb-4">{deleteTarget.beneficiaryId?.name}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => deleteMutation.mutate(deleteTarget._id)}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
