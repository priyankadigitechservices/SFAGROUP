import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, History } from "lucide-react";
import CollectionCycleManager from "../ManageCollection/components/CollectionCycleManager";
import CollectionHistoryTab from "../ManageCollection/components/CollectionHistoryTab";

export default function CollectionCyclePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-10 px-8 mb-8 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold mb-2 tracking-tight">Collection Governance</h1>
            <p className="text-blue-100 text-lg opacity-90 font-medium">Manage cycles, verify institutional disbursements, and audit historical ledgers.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <Tabs defaultValue="cycle" className="w-full">
          <TabsList className="grid w-full md:w-[400px] grid-cols-2 mb-8 bg-white dark:bg-gray-800 p-1 rounded-xl shadow-sm border">
            <TabsTrigger 
              value="cycle" 
              className="flex items-center gap-2 rounded-lg py-2.5 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all"
            >
              <Calendar className="w-4 h-4" />
              Cycle Window
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="flex items-center gap-2 rounded-lg py-2.5 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all transition-all"
            >
              <History className="w-4 h-4" />
              Collections
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cycle" className="mt-0 outline-none">
            <CollectionCycleManager />
          </TabsContent>

          <TabsContent value="history" className="mt-0 outline-none">
            <CollectionHistoryTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
