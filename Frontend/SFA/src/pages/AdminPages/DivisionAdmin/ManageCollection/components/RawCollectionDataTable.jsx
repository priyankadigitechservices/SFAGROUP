import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Search, Download, FileSpreadsheet, Loader2, Filter, FilterX, ChevronDown, Calendar, Users, DollarSign, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import Skeleton from "react-loading-skeleton";
import { getRawPaymentRecords, getRawPaymentMonths } from "@/services/api/collection.api";
import { cn } from "@/lib/utils";

export default function RawCollectionDataTable() {
  // --- DEFERRED SEARCH STATE ---
  const [localSearch, setLocalSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [localMonths, setLocalMonths] = useState([]); 
  const [appliedMonths, setAppliedMonths] = useState([]); 
  
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Advanced Filter States (Client side filtering)
  const [filters, setFilters] = useState({
    lobby: "",
    minAmount: "",
    maxAmount: "",
    minId: "",
    maxId: "",
    startDate: "",
    endDate: "",
  });

  // --- DATA FETCHING ---
  const { data: monthsQuery } = useQuery({
    queryKey: ["raw-months"],
    queryFn: getRawPaymentMonths,
  });

  const availableMonths = monthsQuery?.data || [];

  const { data: recordsData, isLoading } = useQuery({
    queryKey: ["raw-records", appliedMonths, appliedSearch],
    queryFn: () => getRawPaymentRecords({ 
        monthField: appliedMonths.length > 0 ? appliedMonths : "", 
        search: appliedSearch 
    }),
  });

  const rawRecords = recordsData?.data || [];

  // --- FILTERING LOGIC ---
  const [popoverSearch, setPopoverSearch] = useState("");
  const filteredAvailableMonths = useMemo(() => {
    return availableMonths.filter(m => m.toLowerCase().includes(popoverSearch.toLowerCase()));
  }, [availableMonths, popoverSearch]);

  const filteredRecords = useMemo(() => {
    return rawRecords.filter(r => {
      if (filters.lobby && !r.lobby?.toLowerCase().includes(filters.lobby.toLowerCase())) return false;
      const amount = parseFloat(r.amount) || 0;
      if (filters.minAmount && amount < parseFloat(filters.minAmount)) return false;
      if (filters.maxAmount && amount > parseFloat(filters.maxAmount)) return false;
      if (filters.minId || filters.maxId) {
          const sfaId = r.sfaId?.trim() || "";
          if (filters.minId && sfaId < filters.minId) return false;
          if (filters.maxId && sfaId > filters.maxId) return false;
      }
      if (filters.startDate || filters.endDate) {
          try {
              const recordDate = new Date(r.date.trim());
              if (filters.startDate && recordDate < new Date(filters.startDate)) return false;
              if (filters.endDate && recordDate > new Date(filters.endDate)) return false;
          } catch (e) {}
      }
      return true;
    });
  }, [rawRecords, filters]);

  const totalRecords = filteredRecords.length;
  const totalAmountCollected = filteredRecords.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);

  // --- ACTIONS ---
  const handleApplySearch = () => {
    setAppliedSearch(localSearch);
  };

  const handleApplyMonths = () => {
    setAppliedMonths(localMonths);
    setPopoverOpen(false);
  };

  const handleResetFilters = () => {
    setFilters({ lobby: "", minAmount: "", maxAmount: "", minId: "", maxId: "", startDate: "", endDate: "" });
    setLocalSearch("");
    setAppliedSearch("");
    setLocalMonths([]);
    setAppliedMonths([]);
    setPopoverSearch("");
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== "").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 bg-white dark:bg-gray-800 p-6 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl shadow-sm">
              <FileSpreadsheet className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 dark:text-white tracking-tight text-lg">Master Ledger</h3>
              <div className="flex items-center gap-2">
                 <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Optimized Audit Mode</p>
                 <Badge variant="outline" className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 border-emerald-100 py-0 h-4">Static Search: ON</Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            {/* MONTH FILTER POPOVER */}
            <div className="flex items-center gap-2">
              <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full md:w-56 rounded-xl border-slate-100 bg-slate-50 font-bold text-xs h-11 flex justify-between px-4"
                  >
                    <span className="truncate">
                      {localMonths.length === 0 ? "Showing: All Records" : `Selected: ${localMonths.length} Months`}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 ml-2 text-slate-400" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3 rounded-2xl border-slate-100 shadow-2xl space-y-3" align="start">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <Input 
                        placeholder="Search months..." 
                        value={popoverSearch}
                        onChange={(e) => setPopoverSearch(e.target.value)}
                        className="pl-9 h-9 rounded-xl border-slate-50 bg-slate-50 font-bold text-[10px]"
                    />
                  </div>

                  <ScrollArea className="h-48 pr-2">
                    <div className="space-y-1">
                        <div 
                           className="flex items-center space-x-2 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                           onClick={() => setLocalMonths([])}
                        >
                            <Checkbox id="all-months" checked={localMonths.length === 0} onCheckedChange={() => setLocalMonths([])} />
                            <Label htmlFor="all-months" className="text-xs font-bold text-slate-600 cursor-pointer">Show All Months</Label>
                        </div>
                        
                        {filteredAvailableMonths.map(month => (
                          <div 
                            key={month}
                            className="flex items-center space-x-2 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                            onClick={() => {
                                setLocalMonths(prev => 
                                  prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]
                                );
                            }}
                          >
                             <Checkbox 
                                id={`month-${month}`} 
                                checked={localMonths.includes(month)} 
                                onCheckedChange={() => {
                                    setLocalMonths(prev => 
                                      prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]
                                    );
                                }}
                             />
                             <Label htmlFor={`month-${month}`} className="text-xs font-bold text-slate-600 cursor-pointer">{month}</Label>
                          </div>
                        ))}
                    </div>
                  </ScrollArea>
                  
                  <div className="pt-2 border-t border-slate-50 flex gap-2">
                         <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setLocalMonths([])}
                            className="text-[9px] font-black uppercase text-rose-500 h-8 flex-1"
                         >Reset</Button>
                         <Button 
                            size="sm" 
                            onClick={handleApplyMonths}
                            className="text-[9px] font-black uppercase bg-slate-900 text-white h-8 flex-1"
                         >Apply</Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* NAME/ID SEARCH BAR */}
            <div className="relative w-full md:w-80 flex items-center gap-2">
               <div className="relative flex-1">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <Input 
                    placeholder="Search by Name, SFA ID..." 
                    className="pl-11 h-11 rounded-2xl border-slate-100 focus:ring-emerald-500 bg-slate-50 font-bold text-xs shadow-sm"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplySearch()}
                 />
               </div>
               <Button 
                 onClick={handleApplySearch}
                 className="h-11 w-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 shrink-0 transition-all active:scale-95"
               >
                 <Search className="w-5 h-5 font-bold" />
               </Button>
            </div>
            
            <div className="flex items-center gap-2 w-full md:w-auto">
                <Button 
                    variant={showFilters ? "secondary" : "outline"}
                    onClick={() => setShowFilters(!showFilters)}
                    className={cn("h-11 rounded-2xl px-5 font-bold text-xs transition-all relative border-slate-100", {
                        "bg-emerald-600 text-white border-none": activeFilterCount > 0 && !showFilters
                    })}
                >
                    <Filter className="w-4 h-4 mr-2" />
                    Advanced
                    {activeFilterCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-rose-500 text-white w-5 h-5 rounded-full text-[10px] flex items-center justify-center border-2 border-white">
                            {activeFilterCount}
                        </span>
                    )}
                </Button>

                <Button 
                    variant="outline" 
                    className="h-11 rounded-2xl border-emerald-100 text-emerald-600 bg-emerald-100/20 hover:bg-emerald-100/40 px-5 transition-all border-2"
                >
                    <Download className="w-4 h-4 mr-2" />
                    <span className="font-bold uppercase text-[10px] tracking-widest">CSV</span>
                </Button>
            </div>
          </div>
        </div>

        {/* ADVANCED FILTERS PANEL */}
        {showFilters && (
          <div className="pt-6 border-t border-slate-50 mt-2 animate-in slide-in-from-top-4 duration-300">
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Lobby / Headquarter</label>
                    <Input 
                        placeholder="e.g. ANVT, NDLS..." 
                        className="h-10 rounded-xl bg-slate-50 border-none font-bold text-xs"
                        value={filters.lobby}
                        onChange={(e) => setFilters({...filters, lobby: e.target.value})}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Amount Range (₹)</label>
                    <div className="flex items-center gap-2">
                        <Input 
                            type="number" 
                            placeholder="Min" 
                            className="h-10 rounded-xl bg-slate-50 border-none font-bold text-xs"
                            value={filters.minAmount}
                            onChange={(e) => setFilters({...filters, minAmount: e.target.value})}
                        />
                        <span className="text-slate-300">-</span>
                        <Input 
                            type="number" 
                            placeholder="Max" 
                            className="h-10 rounded-xl bg-slate-50 border-none font-bold text-xs"
                            value={filters.maxAmount}
                            onChange={(e) => setFilters({...filters, maxAmount: e.target.value})}
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">SFA ID Range</label>
                    <div className="flex items-center gap-2">
                        <Input 
                            placeholder="From" 
                            className="h-10 rounded-xl bg-slate-50 border-none font-bold text-xs"
                            value={filters.minId}
                            onChange={(e) => setFilters({...filters, minId: e.target.value})}
                        />
                        <span className="text-slate-300">→</span>
                        <Input 
                            placeholder="To" 
                            className="h-10 rounded-xl bg-slate-50 border-none font-bold text-xs"
                            value={filters.maxId}
                            onChange={(e) => setFilters({...filters, maxId: e.target.value})}
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Date Range</label>
                    <div className="flex items-center gap-2">
                        <Input 
                            type="date"
                            className="h-10 rounded-xl bg-slate-50 border-none font-bold text-xs"
                            value={filters.startDate}
                            onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                        />
                        <Input 
                            type="date"
                            className="h-10 rounded-xl bg-slate-50 border-none font-bold text-xs"
                            value={filters.endDate}
                            onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                        />
                    </div>
                </div>
             </div>
             
             <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-50">
                <p className="text-[10px] font-bold text-slate-400 italic font-mono">Found {filteredRecords.length} records in current buffer.</p>
                <div className="flex items-center gap-3">
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleResetFilters}
                        className="text-slate-400 hover:text-rose-500 font-bold text-[10px] uppercase tracking-widest h-8 rounded-lg"
                    >
                        <FilterX className="w-3.5 h-3.5 mr-2" />
                        Clear All
                    </Button>
                    <Button 
                        size="sm" 
                        onClick={() => setShowFilters(false)}
                        className="bg-slate-900 text-white hover:bg-black font-bold text-[10px] uppercase tracking-widest h-8 px-5 rounded-lg"
                    >
                        Hide Panel
                    </Button>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-slate-100 shadow-sm rounded-[2rem] hover:shadow-lg transition-all duration-300">
            <CardContent className="p-8 flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Total Verified Members</p>
                    <p className="text-4xl font-black text-slate-900 leading-none">{isLoading ? <Skeleton width={100} /> : totalRecords.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-slate-300" />
                </div>
            </CardContent>
        </Card>
        <Card className="bg-white border-slate-100 shadow-sm rounded-[2rem] hover:shadow-lg transition-all duration-300 ring-2 ring-emerald-50 ring-offset-0">
            <CardContent className="p-8 flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Filtered Fund Collected</p>
                    <p className="text-4xl font-black text-emerald-600 leading-none">{isLoading ? <Skeleton width={120} /> : `₹${totalAmountCollected.toLocaleString()}`}</p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-emerald-300" />
                </div>
            </CardContent>
        </Card>
        <Card className="bg-slate-900 border-none shadow-xl rounded-[2rem] hover:scale-[1.02] transition-all duration-300 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <CardContent className="p-8 relative z-10">
                <p className="text-[10px] font-black uppercase text-white/50 tracking-widest mb-2">Selected Ledger Months</p>
                <div className="flex items-center justify-between">
                    <p className="text-3xl font-black text-white">
                        {appliedMonths.length === 0 ? "ALL" : appliedMonths.length > 1 ? "MULTI" : appliedMonths[0]?.toUpperCase()}
                    </p>
                    <Calendar className="w-6 h-6 text-white/20" />
                </div>
            </CardContent>
        </Card>
      </div>

      {/* THE MEGA EXCEL TABLE */}
      <Card className="border border-slate-100 shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
        <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-gray-800 px-8 py-5 flex justify-between items-center">
            <h2 className="text-slate-800 dark:text-gray-200 text-xs font-black tracking-[0.2em] uppercase">
                INSTITUTIONAL PAYMENT STATUS FOR {appliedMonths.length === 0 ? "ALL RECORDS" : appliedMonths.length > 3 ? "MULTI-SELECTION" : appliedMonths.join(", ").toUpperCase()}
            </h2>
            {activeFilterCount > 0 && <Badge className="bg-emerald-600 text-white border-none rounded-lg px-3 py-1 text-[10px] font-bold">FILTERS ACTIVE</Badge>}
        </div>
        
        {isLoading ? (
            <div className="p-24 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest italic">Sychronizing massive dataset...</p>
            </div>
        ) : filteredRecords.length === 0 ? (
            <div className="text-center py-32">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <Search className="w-8 h-8 text-slate-200" />
                </div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight underline italic decoration-emerald-500 underline-offset-4">No Matching Data</h3>
                <p className="text-slate-400 text-sm mt-3 max-w-xs mx-auto font-medium">Try updating your ledger selection or adjusting filters to synchronize records.</p>
                <Button variant="link" onClick={handleResetFilters} className="mt-4 text-emerald-600 font-black uppercase text-[11px] tracking-widest decoration-2">Clear Parameters</Button>
            </div>
        ) : (
            <div className="overflow-x-auto w-full max-h-[750px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                <table className="w-full text-[11px] text-left border-collapse table-auto">
                    <thead className="bg-slate-50/50 sticky top-0 z-10 backdrop-blur-md border-b border-gray-100">
                        <tr>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[60px] text-center">SL.NO</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[150px]">MONTH/YEAR</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest w-28 text-center px-4">DATE</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[60px] text-center">ZONE</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[80px] text-center">DIV</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[100px]">LOBBY</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[80px]">SFA ID</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[200px]">MEMBER NAME</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[100px]">CMS ID</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[180px]">RECEIVED BY</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[100px]">AMOUNT</th>
                            <th className="px-5 py-4 font-black text-slate-400 border-r border-gray-100 text-[9px] uppercase tracking-widest min-w-[120px]">PAY MODE</th>
                            <th className="px-5 py-4 font-black text-slate-400 text-[9px] uppercase tracking-widest min-w-[200px] last:pr-8 text-center">REMARK</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 bg-white">
                        {filteredRecords.map((r, i) => (
                            <tr key={i} className="group hover:bg-slate-50/50 transition-all border-b border-gray-50 last:border-0 cursor-default">
                                <td className="px-5 py-3 border-r border-gray-100 text-slate-400 font-mono text-center text-[10px]">{r.slNo}</td>
                                <td className="px-5 py-3 border-r border-gray-100 font-black text-emerald-700 uppercase tracking-tighter">{r.monthField}</td>
                                <td className="px-5 py-3 border-r border-gray-100 text-slate-600 w-28 text-center font-bold px-4">{r.date?.trim() || '---'}</td>
                                <td className="px-5 py-3 border-r border-gray-100 font-bold text-slate-500 text-center uppercase tracking-widest">{r.zone?.trim() || "NR"}</td>
                                <td className="px-5 py-3 border-r border-gray-100 font-bold text-slate-500 text-center uppercase tracking-widest">{(r.division || "Delhi").trim()}</td>
                                <td className="px-5 py-3 border-r border-gray-100 font-black text-slate-800 uppercase text-[10px]">{r.lobby?.trim()}</td>
                                <td className="px-5 py-3 border-r border-gray-100 font-black text-blue-600 tracking-tighter">{r.sfaId?.trim()}</td>
                                <td className="px-5 py-3 border-r border-gray-100 font-black text-slate-900 uppercase">{r.name?.trim()}</td>
                                <td className="px-5 py-3 border-r border-gray-100 text-slate-500 font-bold tracking-tight">{r.cmsId?.trim()}</td>
                                <td className="px-5 py-3 border-r border-gray-100 text-slate-700 font-medium">{r.receivedBy?.trim()}</td>
                                <td className="px-5 py-3 border-r border-gray-100 font-black text-emerald-600 text-sm">₹{r.amount}</td>
                                <td className="px-5 py-3 border-r border-gray-100">
                                    <Badge variant="outline" className={cn("text-[8px] font-black uppercase px-2 py-0 border-none shadow-sm h-5", {
                                        "bg-amber-100 text-amber-700": r.modeOfPay?.includes('CASH'),
                                        "bg-blue-100 text-blue-700": !r.modeOfPay?.includes('CASH')
                                    })}>
                                        {r.modeOfPay?.trim()}
                                    </Badge>
                                </td>
                                <td className="px-5 py-3 text-slate-400 font-medium text-[10px] italic last:pr-8" title={r.remark}>{r.remark?.trim() || "-"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </Card>
    </div>
  );
}
