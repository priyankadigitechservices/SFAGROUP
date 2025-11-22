import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import InitiateCollectionModal from "./InitiateCollectionModal";
import { Search, User, Wallet, Users } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const ITEMS_PER_PAGE = 10;

export default function BeneficiaryList({ members, isLoading }) {
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter members based on search
  const filteredMembers = members?.filter(
    (m) =>
      m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.hrmsId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.cmsId?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Pagination logic
  const totalPages = Math.ceil(filteredMembers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedMembers = filteredMembers.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // Skeleton Loader
  if (isLoading) {
    return (
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
        <div className="mb-6">
          <Skeleton height={40} className="mb-4" borderRadius="0.5rem" />
          <Skeleton height={40} borderRadius="0.5rem" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Skeleton circle width={48} height={48} />
                <div className="flex-1">
                  <Skeleton width="80%" height={20} />
                  <Skeleton width="60%" height={16} className="mt-1" />
                </div>
              </div>
              <Skeleton height={12} className="mb-1" />
              <Skeleton height={12} className="mb-3" />
              <Skeleton height={36} borderRadius="0.375rem" />
            </Card>
          ))}
        </div>
      </Card>
    );
  }

  // Empty State
  if (!members || members.length === 0) {
    return (
      <Card className="p-12 text-center bg-white dark:bg-gray-800 shadow-lg">
        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No Beneficiaries Found
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          There are no beneficiaries in your division yet.
        </p>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
        {/* Header with Search */}
        <div className="mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600" />
              Division Beneficiaries
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
              {filteredMembers.length} {filteredMembers.length === 1 ? "member" : "members"}
            </span>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search by name, HRMS ID, or CMS ID..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
            />
          </div>
        </div>

        {/* No Results */}
        {filteredMembers.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
              No Results Found
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Try adjusting your search terms
            </p>
          </div>
        ) : (
          <>
            {/* Member Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
              {paginatedMembers.map((m, index) => (
                <Card
                  key={m._id}
                  className="p-4 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-600 group cursor-pointer"
                  style={{
                    animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`,
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600">
                      <AvatarFallback className="text-white font-semibold">
                        {m.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {m.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Member
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 mb-3 text-sm">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <span className="font-medium text-gray-500 dark:text-gray-400">HRMS:</span>
                      <span className="font-mono">{m.hrmsId || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <span className="font-medium text-gray-500 dark:text-gray-400">CMS:</span>
                      <span className="font-mono">{m.cmsId || "N/A"}</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => setSelected(m)}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
                    size="sm"
                  >
                    <Wallet className="w-4 h-4 mr-2" />
                    Initiate Collection
                  </Button>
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
                    // Show first, last, current, and adjacent pages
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

      <InitiateCollectionModal selected={selected} setSelected={setSelected} />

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
