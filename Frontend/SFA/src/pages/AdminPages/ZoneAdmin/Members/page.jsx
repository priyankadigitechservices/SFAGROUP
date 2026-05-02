
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import axiosInstance from "@/services/api/api";
import { 
  Users, 
  MapPin, 
  History,
  Building2,
  ArrowRight,
  CalendarIcon,
  Loader2,
  Building
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ZoneMembersPage() {
  const { data: pastMembersData, isLoading: isPastLoading } = useQuery({
    queryKey: ["pastMembersZone"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/past-members");
      return res.data;
    }
  });

  return (
    <div className="p-4 sm:p-8 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Building className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
            Zonal Personnel Archive
          </h1>
          <p className="text-slate-500 font-bold mt-1 text-[10px] sm:text-sm">Managing inter-zonal personnel movement and historical database for the command.</p>
        </div>
      </div>

      <Tabs defaultValue="past" className="space-y-6">
        <TabsList className="bg-white/50 backdrop-blur-md p-1 rounded-2xl h-11 w-full md:w-auto self-start border border-white/50 shadow-sm">
          <TabsTrigger value="past" className="rounded-xl h-full px-8 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm">
            Historical Archive (Inter-Zone)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="past" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <PastMembersList members={pastMembersData?.members || []} isLoading={isPastLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PastMembersList({ members, isLoading }) {
  if (isLoading) {
    return (
      <Card className="border-none shadow-xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem]">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Retrieving Zonal Historical Records...</p>
        </CardContent>
      </Card>
    );
  }

  if (members.length === 0) {
    return (
      <Card className="border-none shadow-xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem]">
        <CardContent className="p-8 sm:p-16 text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <History className="w-8 h-8 sm:w-10 sm:h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">No Historical Data</h3>
          <p className="text-slate-500 font-medium max-w-xs mx-auto">No members have been transferred out of this zone recently.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-2xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem] border-slate-100/50">
      <CardHeader className="bg-gradient-to-br from-slate-900 to-indigo-900 p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
            <History className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <CardTitle className="text-2xl font-black tracking-tight uppercase">Zonal Transaction Archive</CardTitle>
            <CardDescription className="text-slate-400 font-black uppercase tracking-[0.2em] text-[8px] mt-1">Verification Log: Outbound Inter-Zone Movement History</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 px-8">Member Identity</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 text-center">Origin Hub</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6">Destination Hub/Zone</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6">Transfer Date</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 text-right px-8">System Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((transfer) => (
                <TableRow key={transfer._id} className="group hover:bg-indigo-50/20 transition-all duration-300 border-slate-50/50">
                  <TableCell className="py-6 px-8">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12 border-2 border-white shadow-xl group-hover:scale-110 transition-transform duration-500">
                        <AvatarImage src={transfer.userId?.avatar || transfer.userId?.Avatar} />
                        <AvatarFallback className="bg-slate-900 text-white font-black text-xs">
                          {transfer.userId?.name?.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight text-sm">{transfer.userId?.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{transfer.userId?.sfaId}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className="bg-slate-100 text-slate-600 border-none font-black text-[9px] uppercase tracking-widest px-3 py-1 rounded-md">
                      {transfer.oldHQ?.name || 'ZONE_HQ'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                       <div className="flex items-center gap-2">
                          <div className="p-1 bg-indigo-50 rounded">
                             <ArrowRight className="w-3 h-3 text-indigo-500" />
                          </div>
                          <span className="font-black text-slate-700 text-[10px] uppercase tracking-widest">{transfer.newHQ?.name || 'EXTERNAL_HQ'}</span>
                       </div>
                       <div className="flex items-center gap-2 text-slate-400">
                          <Building2 className="w-3 h-3" />
                          <span className="font-bold text-[8px] uppercase tracking-widest">{transfer.newZone?.name || 'OTHER_ZONE'}</span>
                       </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-slate-500">
                       <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />
                       <span className="font-bold text-[10px] uppercase tracking-widest">{new Date(transfer.reviewedAt || transfer.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-8">
                    <Badge className="bg-emerald-500 text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg shadow-emerald-900/10">
                      SECURED TRAN
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

const Card = ({ children, className }) => (
  <div className={cn("bg-white rounded-xl shadow-md overflow-hidden", className)}>
    {children}
  </div>
);

const CardHeader = ({ children, className }) => (
  <div className={cn("p-6", className)}>
    {children}
  </div>
);

const CardTitle = ({ children, className }) => (
  <h3 className={cn("text-xl font-bold", className)}>
    {children}
  </h3>
);

const CardDescription = ({ children, className }) => (
  <p className={cn("text-sm text-gray-500", className)}>
    {children}
  </p>
);

const CardContent = ({ children, className }) => (
  <div className={cn("p-6", className)}>
    {children}
  </div>
);
