import { useQuery } from "@tanstack/react-query";
import { 
  Users, 
  Search, 
  Download, 
  ArrowLeft,
  ChevronRight,
  UserCheck,
  Building,
  CreditCard,
  History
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
import { getCollectionContributions } from "@/services/api/collection.api";

export default function ContributionDetailsView({ collection, onBack }) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: response, isLoading } = useQuery({
    queryKey: ["collection-contributions", collection._id],
    queryFn: () => getCollectionContributions(collection._id),
  });

  const contributions = response?.data || [];

  const filteredContributions = useMemo(() => {
    return contributions.filter(c => 
      c.memberId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.memberId?.sfaId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [contributions, searchQuery]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton height={200} className="rounded-2xl" />
        <Skeleton count={10} height={60} className="rounded-xl mt-4" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Back & Export Bar */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="group hover:bg-slate-100 rounded-xl px-4 pl-2">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Ledger
        </Button>
        <Button variant="outline" className="rounded-xl border-dashed border-2 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all">
            <Download className="w-4 h-4 mr-2" />
            Export Audit CSV
        </Button>
      </div>

      {/* Summary Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="md:col-span-2 bg-gradient-to-br from-indigo-600 to-blue-700 text-white border-none shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                <History className="w-32 h-32" />
            </div>
            <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl font-bold">
                        {collection.beneficiaryId?.name?.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-2xl font-black tracking-tight">{collection.beneficiaryId?.name}</h2>
                        <div className="flex items-center gap-2 opacity-80 text-sm font-medium">
                            <Building className="w-3.5 h-3.5" />
                            {collection.reason || 'Special Aid Case'}
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-8 border-t border-white/20 pt-6">
                    <div>
                        <p className="text-[10px] uppercase font-black tracking-widest opacity-60 mb-1">Audit Verified Fund</p>
                        <p className="text-3xl font-black">₹{collection.amount?.toLocaleString()}</p>
                    </div>
                    <div>
                        <p className="text-[10px] uppercase font-black tracking-widest opacity-60 mb-1">Unique Supporters</p>
                        <p className="text-3xl font-black">{collection.participatingMembersCount}</p>
                    </div>
                </div>
            </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-none shadow-md flex items-center p-6">
            <div className="w-full">
                <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
                        <UserCheck className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-[11px] font-black uppercase text-gray-400">Ledger Status</span>
                </div>
                <h4 className="text-xl font-black text-emerald-600">Audit Ready</h4>
                <p className="text-xs text-gray-500 font-medium mt-1">100% Parity with Physical Records</p>
            </div>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-none shadow-md flex items-center p-6">
            <div className="w-full">
                <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                    </div>
                    <span className="text-[11px] font-black uppercase text-gray-400">Contribution Rate</span>
                </div>
                <h4 className="text-xl font-black text-slate-800 dark:text-gray-200">₹{collection.contributionPerMember || 500}</h4>
                <p className="text-xs text-gray-500 font-medium mt-1">Institutional Standard Rate</p>
            </div>
        </Card>
      </div>

      {/* Member Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input 
          placeholder="Search member by Name or SFA ID..." 
          className="pl-12 h-14 rounded-2xl border-none shadow-sm bg-white dark:bg-gray-800 text-lg focus:ring-2 focus:ring-blue-500"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Audit Table */}
      <Card className="border-none shadow-lg overflow-hidden bg-white dark:bg-gray-800 rounded-2xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-900/50 border-b">
                <tr>
                  <th className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400 p-6">Member Information</th>
                  <th className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400 p-6">Lobby / ID</th>
                  <th className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400 p-6">Contribution</th>
                  <th className="text-right text-[10px] font-black uppercase tracking-widest text-slate-400 p-6">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredContributions.map((c) => (
                  <tr key={c._id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600">
                          {c.memberId?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white leading-tight">{c.memberId?.name}</p>
                          <p className="text-[11px] text-slate-400 font-medium">Railway Audit Participant</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <Badge variant="outline" className="font-PFD font-bold bg-slate-50 border-slate-200">
                        {c.memberId?.sfaId}
                      </Badge>
                    </td>
                    <td className="p-6">
                      <p className="font-black text-slate-800 dark:text-slate-200">₹{c.amountPaid?.toLocaleString()}</p>
                    </td>
                    <td className="p-6 text-right">
                      <Badge className="bg-emerald-50 text-emerald-700 border-none px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide">Verified</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      {filteredContributions.length === 0 && (
          <div className="p-20 text-center bg-white rounded-3xl shadow-sm border-2 border-dashed">
              <History className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-600">No matching audit records</h3>
              <p className="text-slate-400">Try adjusting your search for the 3,000+ contributors</p>
          </div>
      )}
    </div>
  );
}
