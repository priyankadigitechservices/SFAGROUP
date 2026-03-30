import { Wallet, LayoutGrid } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import RawCollectionDataTable from "../ManageCollection/components/RawCollectionDataTable";

export default function DivisionCollectionsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 text-slate-900 dark:text-slate-100">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 py-6 px-6 md:px-8 mb-6">
        <div className="flex items-center gap-3 mb-1">
            <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-md">
                <Wallet className="w-4 h-4" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">Raw Payment Data</h1>
            <Badge variant="outline" className="text-[10px] uppercase font-black tracking-widest bg-slate-50 text-slate-500 border-slate-200 ml-2">Master Ledger</Badge>
        </div>
        <p className="text-slate-500 text-sm font-medium pl-10">
          High-fidelity audit of institutional raw contributions and verified historical records.
        </p>
      </div>

      <div className="w-full px-4 md:px-8">
        <RawCollectionDataTable />
      </div>
    </div>
  );
}
