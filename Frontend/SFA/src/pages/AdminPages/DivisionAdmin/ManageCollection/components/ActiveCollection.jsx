import { useState } from "react";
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
import { Wallet, Edit, Trash2, Clock, TrendingUp, CheckCircle, XCircle, Calendar } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { format } from "date-fns";

const ITEMS_PER_PAGE = 6;

export default function ActiveCollections({ data, isLoading }) {
  const [edit, setEdit] = useState(null);
  const [scrap, setScrap] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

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
          No Collections Yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Start by initiating a collection for a beneficiary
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
              Collections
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
              {filteredCollections.length} {filteredCollections.length === 1 ? "collection" : "collections"}
            </span>
          </div>
        </div>

        {/* No Results */}
        {filteredCollections.length === 0 ? (
          <div className="text-center py-12">
            <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
              No Collections Found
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
                            {c.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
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
                      <Badge className={`${statusConfig.className} flex items-center gap-1 capitalize`}>
                        {statusConfig.icon}
                        {c.status}
                      </Badge>
                    </div>

                    {/* Amount */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-300 mb-1">Collection Amount</p>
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

                    {/* Reason (if scrapped) */}
                    {c.status === "scrapped" && c.reason && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-3">
                        <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-1">Reason:</p>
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
                      </div>
                    )}

                    {c.status !== "active" && (
                      <div className="text-center py-2 text-sm text-gray-500 dark:text-gray-400 italic">
                        No actions available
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
