import React from "react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAllUserAnnouncements } from "@/services/api/api";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";

export default function AllAnnouncements() {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["allUserAnnouncements", page, limit],
    queryFn: () => fetchAllUserAnnouncements(page, limit),
    keepPreviousData: true,
  });

  const announcements = data?.announcements || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">All Announcements</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <p>Loading...</p>
        ) : isError ? (
          <p className="text-red-500">Failed to load announcements.</p>
        ) : announcements.length === 0 ? (
          <p>No announcements found.</p>
        ) : (
          announcements.map((a) => (
            <div key={a.id} className="border rounded p-4">
              <h3 className="font-semibold text-lg">{a.title}</h3>
              <div 
                className="text-sm text-gray-600 mt-1 prose prose-sm max-w-none" 
                dangerouslySetInnerHTML={{ __html: a.content }}
              />
              <div className="flex justify-between items-center mt-3">
                <span className="text-xs text-gray-500">
                  {new Date(a.date).toLocaleString()}
                </span>
                <a href={`/announcements/${a.id}`} className="text-blue-600">
                  View
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex justify-between items-center">
        <button
          className="btn btn-secondary"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          Previous
        </button>
        <div>
          Page {page} of {totalPages}
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>

      <div className="mt-6">
        <AnnouncementsPreview limit={3} />
      </div>
    </div>
  );
}
