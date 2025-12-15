import React, { useEffect, useState } from 'react';
import useUser from "@/hook/getUser";
import axiosInstance from "@/services/api/api";
import MembershipTimeline from "@/components/MembershipTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

function HistoryPage() {
  const { data: user, isFetching: isUserLoading } = useUser();
  const [historyData, setHistoryData] = useState({ timeline: [], membershipHistory: [], formHistory: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    if (!user?._id) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(`/history/${user._id}`);
      if (response.data.success) {
        setHistoryData(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
      setError("Failed to load history data.");
      toast.error("Could not fetch membership history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchHistory();
    }
  }, [user?._id]);

  if (isUserLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
              <History className="w-6 h-6 text-blue-600" />
              SFA Membership History
            </h1>
            <p className="text-sm text-gray-500">
              View your complete SFA application and membership timeline.
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchHistory} 
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Content */}
        <Card className="shadow-sm border-gray-200">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
             <CardTitle className="text-lg font-medium text-gray-800">Timeline</CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6">
            {error ? (
              <div className="p-8 text-center text-red-500 bg-red-50 rounded-lg m-4">
                <p>{error}</p>
                <Button variant="link" onClick={fetchHistory} className="text-red-700 mt-2">Try Again</Button>
              </div>
            ) : (
                <div className="bg-white rounded-lg p-2 sm:p-4">
                    {loading && historyData.timeline.length === 0 ? (
                        <div className="flex justify-center p-8">
                             <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
                        </div>
                    ) : (
                        <MembershipTimeline timeline={historyData.timeline} />
                    )}
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default HistoryPage;
