import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Search, User, Wallet, Users, CheckSquare } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const ITEMS_PER_PAGE = 10;

export default function BeneficiaryList({ members, isLoading }) {
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  
  // Multi-select state
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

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

  // Multi-select handlers
  const toggleMemberSelection = (member) => {
    setSelectedMembers((prev) =>
      prev.find((m) => m._id === member._id)
        ? prev.filter((m) => m._id !== member._id)
        : [...prev, member]
    );
  };

  const toggleSelectAll = () => {
    if (selectedMembers.length === paginatedMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers([...paginatedMembers]);
    }
  };

  const isAllSelected = paginatedMembers.length > 0 && selectedMembers.length === paginatedMembers.length;
  const isSomeSelected = selectedMembers.length > 0;

  const handleBulkModalClose = () => {
    setIsBulkModalOpen(false);
    setSelectedMembers([]);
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
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600" />
              Select Beneficiaries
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

          {/* Select All & Bulk Action Bar */}
          <div className="flex items-center justify-between flex-wrap gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center gap-3">
              <Checkbox
                id="select-all"
                checked={isAllSelected}
                onCheckedChange={toggleSelectAll}
              />
              <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                {isAllSelected ? "Deselect All" : "Select All"} ({paginatedMembers.length})
              </label>
            </div>

            {isSomeSelected && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                  {selectedMembers.length} selected
                </span>
                <Button
                  onClick={() => setIsBulkModalOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  size="sm"
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  Initiate Collection
                </Button>
              </div>
            )}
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
              {paginatedMembers.map((m, index) => {
                const isChecked = selectedMembers.some((sm) => sm._id === m._id);
                return (
                  <Card
                    key={m._id}
                    className={`p-4 shadow-md hover:shadow-xl transition-all duration-300 border-2 cursor-pointer ${
                      isChecked
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-600"
                    } group`}
                    style={{
                      animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`,
                    }}
                    onClick={() => toggleMemberSelection(m)}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleMemberSelection(m)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1"
                      />
                      <Avatar className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600">
                        <AvatarFallback className="text-white font-semibold text-sm">
                          {m.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold truncate transition-colors ${
                          isChecked ? "text-blue-700 dark:text-blue-300" : "text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400"
                        }`}>
                          {m.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Member
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1 mb-3 text-sm pl-8">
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
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(m);
                      }}
                      variant="outline"
                      className="w-full border-blue-300 text-blue-600 hover:bg-blue-50"
                      size="sm"
                    >
                      <Wallet className="w-4 h-4 mr-2" />
                      Single Collection
                    </Button>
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

      {/* Single collection modal (existing) */}
      <InitiateCollectionModal selected={selected} setSelected={setSelected} />

      {/* Bulk collection modal (new) */}
      <BulkCollectionModal
        selectedMembers={selectedMembers}
        isOpen={isBulkModalOpen}
        onClose={handleBulkModalClose}
      />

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
