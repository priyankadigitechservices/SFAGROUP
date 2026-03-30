import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  CalendarIcon, 
  Clock, 
  Save, 
  HelpCircle, 
  AlertTriangle,
  FileCheck
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useSelector } from "react-redux";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";

export default function CollectionCycleManager() {
  const qc = useQueryClient();
  const user = useSelector((state) => state.user.data);
  const divisionId = user?.division?._id || user?.division;

  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const [appStart, setAppStart] = useState(null);
  const [appEnd, setAppEnd] = useState(null);
  const [verStart, setVerStart] = useState(null);
  const [verEnd, setVerEnd] = useState(null);
  const [initStart, setInitStart] = useState(null);
  const [initEnd, setInitEnd] = useState(null);

  // Fetch current cycles
  const { data: cycles, isLoading } = useQuery({
    queryKey: ["collection-cycles", divisionId, year],
    queryFn: async () => {
      const res = await axiosInstance.get(`/division-admin/collection-cycle/${divisionId}?year=${year}`);
      return res.data.data;
    },
    enabled: !!divisionId
  });

  const mutation = useMutation({
    mutationFn: async (data) => {
      return await axiosInstance.post("/division-admin/collection-cycle", data);
    },
    onSuccess: () => {
      qc.invalidateQueries(["collection-cycles"]);
      toast.success("Monthly calendar saved successfully");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to save calendar");
    }
  });

  const handleSave = () => {
    if (!appStart || !appEnd || !verStart || !verEnd || !initStart || !initEnd) {
      toast.error("Please set all date ranges");
      return;
    }

    mutation.mutate({
      divisionId,
      month,
      year,
      applicationWindow: { start: appStart, end: appEnd },
      verificationWindow: { start: verStart, end: verEnd },
      initiationWindow: { start: initStart, end: initEnd }
    });
  };

  const currentCycle = cycles?.find(c => c.month === month);

  // Helper to load cycle into state
  const loadCycle = (cycle) => {
    setAppStart(new Date(cycle.applicationWindow.start));
    setAppEnd(new Date(cycle.applicationWindow.end));
    setVerStart(new Date(cycle.verificationWindow.start));
    setVerEnd(new Date(cycle.verificationWindow.end));
    setInitStart(new Date(cycle.initiationWindow.start));
    setInitEnd(new Date(cycle.initiationWindow.end));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Monthly Collection Calendar</h2>
          <p className="text-sm text-gray-500">Define administrative windows for help requests and collections.</p>
        </div>
        <div className="flex items-center gap-3">
           <select 
             className="bg-white dark:bg-gray-800 border rounded-md p-2 text-sm"
             value={month}
             onChange={(e) => setMonth(parseInt(e.target.value))}
           >
             {Array.from({length: 12}).map((_, i) => (
               <option key={i+1} value={i+1}>{format(new Date(2024, i, 1), 'MMMM')}</option>
             ))}
           </select>
           <Button 
             variant="outline" 
             onClick={() => currentCycle && loadCycle(currentCycle)}
             disabled={!currentCycle}
           >
             Load Saved
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Application Window */}
        <Card className="p-6 border-blue-100 bg-blue-50/20 dark:bg-blue-900/10">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <HelpCircle className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold text-blue-900 dark:text-blue-300 uppercase text-xs tracking-wider">Window 1: Application</h3>
          </div>
          <p className="text-xs text-blue-700 mb-6">Period when members can submit their aid requests.</p>
          
          <div className="space-y-4">
            <DatePicker label="Start Date" date={appStart} setDate={setAppStart} />
            <DatePicker label="End Date" date={appEnd} setDate={setAppEnd} />
          </div>
        </Card>

        {/* Verification Window */}
        <Card className="p-6 border-amber-100 bg-amber-50/20 dark:bg-amber-900/10">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-amber-100 rounded-lg">
              <FileCheck className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="font-bold text-amber-900 dark:text-amber-300 uppercase text-xs tracking-wider">Window 2: Scrutiny</h3>
          </div>
          <p className="text-xs text-amber-700 mb-6">HQ Admin & Committee verification period.</p>
          
          <div className="space-y-4">
            <DatePicker label="Start Date" date={verStart} setDate={setVerStart} />
            <DatePicker label="End Date" date={verEnd} setDate={setVerEnd} />
          </div>
        </Card>

        {/* Initiation Window */}
        <Card className="p-6 border-emerald-100 bg-emerald-50/20 dark:bg-emerald-900/10">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Clock className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="font-bold text-emerald-900 dark:text-emerald-300 uppercase text-xs tracking-wider">Window 3: Initiation</h3>
          </div>
          <p className="text-xs text-emerald-700 mb-6">Division Admin initiation period.</p>
          
          <div className="space-y-4">
            <DatePicker label="Start Date" date={initStart} setDate={setInitStart} />
            <DatePicker label="End Date" date={initEnd} setDate={setInitEnd} />
          </div>
        </Card>

      </div>

      <Card className="p-6 bg-gray-50 dark:bg-gray-800 border-dashed border-2">
         <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
              <div>
                <h4 className="font-bold text-sm">Policy Enforcement</h4>
                <p className="text-xs text-gray-500">Only one general collection will be active for this month once initiated.</p>
              </div>
            </div>
            <Button 
               className="bg-blue-600 hover:bg-blue-700 text-white min-w-[200px]"
               onClick={handleSave}
               disabled={mutation.isPending}
            >
              {mutation.isPending ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Calendar</>}
            </Button>
         </div>
      </Card>

      {/* Summary table */}
      <div className="mt-8">
        <h3 className="text-lg font-bold mb-4">Saved Cycles ({year})</h3>
        <div className="grid gap-3">
           {cycles?.map(c => (
             <div key={c._id} className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border rounded-xl shadow-sm">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-blue-100 flex flex-col items-center justify-center rounded-lg text-blue-700">
                      <span className="text-[10px] font-bold uppercase">{format(new Date(2024, c.month-1, 1), 'MMM')}</span>
                      <span className="text-lg font-bold">{c.year}</span>
                   </div>
                   <div className="flex gap-4">
                      <DateRangeBadge label="App" start={c.applicationWindow.start} end={c.applicationWindow.end} color="blue" />
                      <DateRangeBadge label="Ver" start={c.verificationWindow.start} end={c.verificationWindow.end} color="amber" />
                      <DateRangeBadge label="Init" start={c.initiationWindow.start} end={c.initiationWindow.end} color="emerald" />
                   </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => {
                  setMonth(c.month);
                  loadCycle(c);
                }}>Edit</Button>
             </div>
           ))}
        </div>
      </div>

    </div>
  );
}

function DatePicker({ label, date, setDate }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-extrabold text-gray-400 uppercase ml-1">{label}</label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal h-10",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? format(date, "PPP") : <span>Pick a date</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

function DateRangeBadge({ label, start, end, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100"
  };
  return (
    <div className={cn("px-3 py-1 pb-2 rounded-lg border flex flex-col items-center min-w-[100px]", colors[color])}>
      <span className="text-[9px] font-bold uppercase opacity-60 mb-1">{label}</span>
      <span className="text-[10px] font-bold">{format(new Date(start), 'dd MMM')} - {format(new Date(end), 'dd MMM')}</span>
    </div>
  );
}
