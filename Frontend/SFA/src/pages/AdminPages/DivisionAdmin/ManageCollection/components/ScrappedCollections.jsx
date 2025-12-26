import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { XCircle, Calendar, AlertCircle } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { format } from "date-fns";
import { useState } from "react";

const ITEMS_PER_PAGE = 6;

export default function ScrappedCollections({ data, isLoading }) {
  const [currentPage, setCurrentPage] = useState(1);

  // Filter only scrapped collections
  const scrappedCollections = data?.filter((c) => c.status === "scrapped") || [];

  // Pagination logic
  const totalPages = Math.ceil(scrappedCollections.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedCollections = scrappedCollections.slice(startIndex, endIndex);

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
              <Skeleton height={60} borderRadius="0.375rem" />
            </Card>
          ))}
        </div>
      </Card>
    );
  }

  // Empty State
  if (scrappedCollections.length === 0) {
    return (
      <Card className="p-12 text-center bg-white dark:bg-gray-800 shadow-lg">
        <XCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No Scrapped Collections
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          No collections have been scrapped yet
        </p>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
        {/* Header */}
        <div className="mb-6 space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <XCircle className="w-6 h-6 text-red-600" />
            Scrapped Collections
          </h2>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
              {scrappedCollections.length} {scrappedCollections.length === 1 ? "collection" : "collections"}
            </span>
          </div>
        </div>

        {/* Collection Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {paginatedCollections.map((c, index) => (
            <Card
              key={c._id}
              className="p-5 shadow-md hover:shadow-xl transition-all duration-300 border-2 border-red-200 dark:border-red-800 bg-red-50/30 dark:bg-red-900/10"
              style={{
                animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`,
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600">
                    <AvatarFallback className="text-white font-semibold">
                      {c.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 dark:text-white truncate">
                      {c.beneficiaryId?.name || "Unknown"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Beneficiary
                    </p>
                  </div>
                </div>
                <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  Scrapped
                </Badge>
              </div>

              {/* Amount */}
              <div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-1">Collection Amount</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      ₹{c.amount?.toLocaleString()}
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
                  <XCircle className="w-3 h-3" />
                  <span className="font-medium">Scrapped:</span>
                </div>
                <div className="text-right">
                  {c.updatedAt ? format(new Date(c.updatedAt), "MMM dd, yyyy") : "N/A"}
                </div>
              </div>

              {/* Reason */}
              {c.reason && (
                <div className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-1">Reason:</p>
                      <p className="text-xs text-red-600 dark:text-red-300">{c.reason}</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          ))}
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
      </Card>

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
