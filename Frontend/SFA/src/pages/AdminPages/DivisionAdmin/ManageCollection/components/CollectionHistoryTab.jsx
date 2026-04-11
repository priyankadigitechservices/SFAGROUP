import { useQuery } from "@tanstack/react-query";
import { 
  History, 
  Search, 
  ChevronRight, 
  Calendar, 
  Users, 
  BadgeCheck, 
  SearchX,
  ArrowUpRight,
  TrendingUp,
  Award
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import Skeleton from "react-loading-skeleton";
import { getCollections } from "@/services/api/collection.api";
import ContributionDetailsView from "./ContributionDetailsView";

export default function CollectionHistoryTab({ isLoading: parentLoading }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollection, setSelectedCollection] = useState(null);

  const { data: collections, isLoading: queryLoading } = useQuery({
    queryKey: ["collections-history"],
    queryFn: getCollections,
    select: (data) => data.filter(c => c.status === "completed")
  });

  const isLoading = parentLoading || queryLoading;

  const filteredCollections = useMemo(() => {
    if (!collections) return [];
    return collections.filter(c => 
      c.beneficiaryId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.beneficiaryId?.sfaId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.caseType?.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [collections, searchQuery]);

  if (selectedCollection) {
      return (
          <ContributionDetailsView 
            collection={selectedCollection} 
            onBack={() => setSelectedCollection(null)} 
          />
      );
  }

  if (isLoading) {
    return (
      <Card className="border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
        <CardContent className="p-0">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-6 border-b last:border-0">
              <Skeleton height={80} className="rounded-xl" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
            <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">Historical Ledger</h3>
            <p className="text-xs text-gray-500 font-medium">Verified Institutional Payouts</p>
          </div>
        </div>

        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Search by Name, SFA ID or Case Type..." 
            className="pl-10 h-10 rounded-xl border-gray-200 focus:ring-indigo-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredCollections.length === 0 ? (
        <Card className="border-dashed border-2 p-12 text-center bg-gray-50/50">
          <SearchX className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600">No records found</h3>
          <p className="text-sm text-gray-400">Try adjusting your search criteria</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredCollections.map((entry) => (
            <Card 
              key={entry._id} 
              className="group hover:shadow-lg transition-all duration-300 border-none shadow-md overflow-hidden bg-white dark:bg-gray-800"
            >
              <CardContent 
                className="p-0 cursor-pointer" 
                onClick={() => setSelectedCollection(entry)}
              >
                <div className="flex flex-col md:flex-row md:items-center">
                  {/* Left: Indicator & Date */}
                  <div className={`w-2 self-stretch ${entry.caseType === 'death' ? 'bg-rose-500' : 'bg-indigo-500'}`} />
                  
                  <div className="flex-1 p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-6">
                    {/* Date Block */}
                    <div className="flex flex-row md:flex-col items-center md:items-start gap-4 md:gap-0 min-w-[120px]">
                      <div className="flex items-center gap-2 text-gray-400 mb-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Disbursement</span>
                      </div>
                      <div className="text-sm font-bold text-gray-700 dark:text-gray-300">
                        {new Date(entry.createdAt).toLocaleDateString('en-GB', {
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </div>

                    {/* Member Profile */}
                    <div className="flex-1 flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold ${
                        entry.caseType === 'death' 
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/20' 
                          : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20'
                      }`}>
                        {entry.beneficiaryId?.name?.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="font-bold text-gray-900 dark:text-white leading-tight">
                            {entry.beneficiaryId?.name}
                          </h4>
                          <Badge variant="outline" className="text-[10px] h-4 font-bold bg-slate-50 border-slate-200">
                            {entry.beneficiaryId?.sfaId}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                                <Award className="w-3.5 h-3.5 text-amber-500" />
                                {(() => {
                                    const mapping = {
                                      sick: "Medical Assistance",
                                      death: "Demise of Member Aid",
                                      removal: "Removal from Service Aid",
                                      dismissed: "Dismissal from Service Aid",
                                      spad: "SPAD Case Assistance",
                                    };
                                    return mapping[entry.caseType?.toLowerCase()] || entry.caseType || "General Welfare Aid";
                                })()}
                            </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Block */}
                    <div className="grid grid-cols-2 lg:flex items-center gap-8 lg:gap-12 px-0 md:px-8 border-t md:border-t-0 md:border-x border-gray-100 dark:border-gray-700 py-4 md:py-0">
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                          <TrendingUp className="w-3 h-3 text-emerald-500" /> Fund Total
                        </p>
                        <p className="text-lg font-black text-slate-800 dark:text-slate-200 tracking-tight">
                          ₹{entry.amount?.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                          <Users className="w-3 h-3 text-blue-500" /> Supporters
                        </p>
                        <p className="text-lg font-black text-slate-800 dark:text-slate-200 tracking-tight">
                          {entry.participatingMembersCount || 0}
                        </p>
                      </div>
                    </div>

                    {/* Right: Status/Action */}
                    <div className="flex items-center justify-between md:justify-end gap-4 min-w-[140px]">
                      <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-100 py-1.5 px-3 rounded-lg flex items-center gap-1.5">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-wide">Audit Ready</span>
                      </Badge>
                      <Button variant="ghost" size="icon" className="rounded-xl hover:bg-slate-100 group-hover:translate-x-1 transition-transform">
                        <ArrowUpRight className="w-5 h-5 text-slate-400" />
                      </Button>
                    </div>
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
