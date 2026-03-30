import React from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { Wallet, User } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MdPayments } from "react-icons/md";
import ManualPaymentModal from "../components/ManualPaymentModal";

export default function CurrentCollection() {
  const user = useSelector((state) => state.user.data);
  const [showPayModal, setShowPayModal] = React.useState(false);
  const [selectedCollection, setSelectedCollection] = React.useState(null);

  const {
    data: collections,
    isLoading: collectionsLoading,
  } = useQuery({
    queryKey: ["beneficiaryCollections", "active"],
    queryFn: () => getBeneficiaryCollections("active"),
    enabled: !!user && user?.membershipStatus === "approved",
    select: (data) => (data || []).filter(c => c.status?.trim().toLowerCase() === "active"),
  });

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-xl">
          <Wallet className="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          Current Collection
        </h1>
      </div>

      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Here are the collections that have been initiated and are currently active for you.
      </p>

      {collectionsLoading ? (
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
          <CardHeader className="pb-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-600">
             <Skeleton height={28} width={250} borderRadius="0.5rem" />
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid gap-4 mt-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} height={80} borderRadius="1rem" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : collections && collections.length > 0 ? (
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#B04CFF] via-[#DD45B3] to-[#ED3767]"></div>
          <CardHeader className="p-6 bg-gradient-to-r from-purple-50/40 to-pink-50/40 dark:from-purple-900/10 dark:to-pink-900/10 flex flex-row flex-wrap sm:flex-nowrap items-start justify-between border-b border-purple-50 dark:border-purple-900/20 gap-4">
            <div className="flex flex-col gap-1.5 w-full sm:w-auto">
              <CardTitle className="text-[19px] font-bold text-[#D019AE] dark:text-[#E85BCE]">
                Beneficiary Collections
              </CardTitle>
              <p className="text-[13px] text-gray-500 dark:text-gray-400">
                Collections initiated for you by division admins
              </p>
            </div>
            
            <div className="flex flex-col items-start sm:items-end gap-3 min-w-[140px] w-full sm:w-auto">
              <div className="flex flex-col items-start sm:items-end w-full">
                <span className="bg-[#EFDBFF] text-[#A634FF] font-black tracking-wide text-[9px] uppercase px-2 py-0.5 rounded-full mb-0.5">
                  Collection for {(collections || []).filter(c => c.status?.toLowerCase() === "active").length || 0} {(collections?.length || 0) === 1 ? "Beneficiary" : "Beneficiaries"}
                </span>
                <span className="text-[22px] font-black text-[#A527B7] dark:text-[#D565E5] leading-tight">
                  ₹{(collections || []).filter(c => c.status?.toLowerCase() === "active").reduce((acc, c) => acc + (c.amount || 0), 0)?.toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => setShowPayModal(true)}
                className="w-full sm:w-auto px-5 py-2 bg-[#CB09B3] hover:bg-[#A60692] text-white rounded-xl font-bold text-[13px] shadow-[0_4px_14px_0_rgba(203,9,179,0.39)] transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <MdPayments className="w-4 h-4" /> Pay Total
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
             <div className="flex flex-col gap-4">
                {(collections || []).filter(c => c.status?.toLowerCase() === "active").map((collection, index) => (
                  <div
                    key={collection._id}
                    onClick={() => setSelectedCollection(collection)}
                    className="group flex flex-col md:flex-row md:items-center justify-between p-5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 rounded-2xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-purple-100 dark:hover:border-purple-900/50 cursor-pointer transition-all duration-300"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="w-[46px] h-[46px] shadow-sm">
                        <AvatarImage src={collection.beneficiaryId?.profilePhoto} />
                        <AvatarFallback className="bg-[#6B46C1] text-white font-semibold text-sm">
                          {collection.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col justify-center">
                        <h3 className="font-bold text-gray-900 dark:text-gray-100 text-[14px] uppercase tracking-wide leading-none mb-1">
                          {collection.beneficiaryId?.name || "Unknown"}
                        </h3>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[10px] uppercase font-mono text-gray-400 dark:text-gray-500 leading-none">
                            {collection.beneficiaryId?.sfaId || "N/A"}
                          </span>
                          <span className={`text-[8px] font-black tracking-wider px-1.5 py-0.5 rounded-[4px] uppercase leading-none ${
                            collection.status === "active"
                              ? "bg-[#E6F4EA] text-[#1E8E3E] border border-[#CEEAD6]"
                              : "bg-gray-50 text-gray-600 border border-gray-200"
                          }`}>
                            {collection.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-[#8326D8] dark:text-[#A75CEB] uppercase tracking-wide">
                            {collection.collectionType === "special" ? "Special Collection" : "General Collection"}
                          </span>
                          <span className="text-gray-300 dark:text-gray-600 text-[8px]">•</span>
                          <span className="text-[10px] font-bold text-[#EA4335] uppercase tracking-wide">
                            Reason: {collection.caseType || collection.collectionType || 'General'}
                          </span>
                          {collection.isGlobal && (
                            <>
                              <span className="text-gray-300 dark:text-gray-600 text-[8px]">•</span>
                              <span className="text-[10px] font-bold text-pink-600 uppercase tracking-wide">
                                Global
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-gray-100 dark:border-gray-800 flex items-center justify-between md:justify-end gap-10">
                       {collection.initiatedBy && (
                         <div className="flex flex-col text-left md:text-right">
                           <span className="text-[9px] font-bold text-gray-400/80 uppercase tracking-widest mb-1">Initiated By</span>
                           <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                             Divisional Admin ({collection.initiatedBy.name.split(' ')[0].toUpperCase()})
                           </span>
                         </div>
                       )}
                       <div className="flex flex-col text-right min-w-[60px]">
                         <span className="text-[9px] font-bold text-[#CB09B3]/60 uppercase tracking-widest mb-0.5">Amount</span>
                         <span className="text-[16px] font-black text-[#8326D8] dark:text-[#A75CEB]">₹{collection.amount?.toLocaleString()}</span>
                       </div>
                    </div>
                  </div>
                ))}
             </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
          <CardContent className="p-12 flex flex-col items-center justify-center text-center">
            <Wallet className="w-16 h-16 text-gray-200 dark:text-gray-700 mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">No Active Collections</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
              You're all caught up! There are no pending beneficiary collections that require your attention right now.
            </p>
          </CardContent>
        </Card>
      )}

      {showPayModal && (
        <ManualPaymentModal
          onClose={() => setShowPayModal(false)}
          totalAmount={(collections || []).reduce((acc, c) => acc + (c.amount || 0), 0)}
        />
      )}

      {selectedCollection && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slideUp border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                 <Wallet className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                 Collection Details
              </h2>
              <button 
                onClick={() => setSelectedCollection(null)} 
                className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                 <Avatar className="w-16 h-16 border-4 border-purple-100 dark:border-purple-900/50 shadow-sm">
                    <AvatarImage src={selectedCollection.beneficiaryId?.profilePhoto} />
                    <AvatarFallback className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white font-bold text-xl">
                      {selectedCollection.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                    </AvatarFallback>
                 </Avatar>
                 <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">{selectedCollection.beneficiaryId?.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-mono text-gray-500 dark:text-gray-400">{selectedCollection.beneficiaryId?.sfaId}</span>
                      <Badge variant="outline" className={selectedCollection.status === 'active' ? 'bg-green-50 text-green-700 border-green-200 text-[10px]' : 'bg-gray-50 text-gray-700 border-gray-200 text-[10px]'}>
                        {selectedCollection.status}
                      </Badge>
                    </div>
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                     <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Email Address</p>
                     <p className="font-medium text-gray-800 dark:text-gray-200 truncate">{selectedCollection.beneficiaryId?.email || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                     <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Phone</p>
                     <p className="font-medium text-gray-800 dark:text-gray-200">{selectedCollection.beneficiaryId?.phone || 'N/A'}</p>
                  </div>
                  {selectedCollection.initiatedBy && (
                     <div className="col-span-1 md:col-span-2 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                        <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Initiated By</p>
                        <p className="font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-purple-500" />
                          Divisional Admin ({selectedCollection.initiatedBy?.name})
                        </p>
                     </div>
                  )}
                  
                  <div className="col-span-1 md:col-span-2 bg-purple-50/50 dark:bg-purple-900/10 p-4 rounded-xl border border-purple-100 dark:border-purple-800/50 mt-2">
                     <h4 className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 mb-3 tracking-wider">Collection Category</h4>
                     <div className="flex flex-col gap-2 mb-2">
                        <p className="text-sm font-black text-purple-800 dark:text-purple-200 uppercase tracking-wide">
                           {selectedCollection.collectionType === "special" ? "Special Collection" : "General Collection"}
                        </p>
                        <p className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase flex items-center gap-2">
                           <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                           Reason: {selectedCollection.caseType || selectedCollection.collectionType || 'General'}
                        </p>
                        {selectedCollection.isGlobal && (
                          <p className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase flex items-center gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
                             Global Collection
                          </p>
                        )}
                     </div>
                     {selectedCollection.reason ? (
                       <div className="mt-4 pt-4 border-t border-purple-100 dark:border-purple-800/50">
                         <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">Additional Application Description</p>
                         <p className="font-medium text-gray-800 dark:text-gray-200 text-sm leading-relaxed">{selectedCollection.reason}</p>
                       </div>
                     ) : null}
                  </div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-900/20 dark:via-gray-900 dark:to-pink-900/20 rounded-2xl p-5 border border-purple-100 dark:border-purple-800/50 flex items-center justify-between shadow-sm">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Collection Amount</span>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">Pending Payment Due</span>
                </div>
                <span className="text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  ₹{selectedCollection.amount?.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/50 flex justify-end">
               <button onClick={() => setSelectedCollection(null)} className="px-6 py-2.5 rounded-xl font-bold text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white transition-all shadow-sm active:scale-95">
                 Close
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
