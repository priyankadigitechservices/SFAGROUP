import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getGlobalCollections } from "@/services/api/beneficiaryCollection.api";
import { Wallet, User, Globe, Users, Coins } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MdPayments } from "react-icons/md";
import ManualPaymentModal from "../components/ManualPaymentModal";

export default function GlobalCollections() {
  const user = useSelector((state) => state.user.data);
  const [showPayModal, setShowPayModal] = React.useState(false);
  const [selectedCollection, setSelectedCollection] = React.useState(null);
  const [activeTab, setActiveTab] = useState("");

  const {
    data: collections,
    isLoading: collectionsLoading,
  } = useQuery({
    queryKey: ["globalCollections", "active"],
    queryFn: () => getGlobalCollections("active"),
    enabled: !!user && user?.membershipStatus === "approved",
    select: (data) => (data || []).filter(c => c.status?.trim().toLowerCase() === "active"),
  });

  const collectionsByDivision = React.useMemo(() => {
    if (!collections) return {};
    return collections.reduce((acc, c) => {
      const divName = c.division?.name || "Other";
      if (!acc[divName]) acc[divName] = [];
      acc[divName].push(c);
      return acc;
    }, {});
  }, [collections]);

  const divisions = Object.keys(collectionsByDivision).sort();

  const activeCollections = activeTab ? collectionsByDivision[activeTab] || [] : [];
  
  // Calculate stats for the active division
  const activeDivTotalAmount = activeCollections.reduce((acc, c) => acc + (c.amount || 0), 0);
  const activeDivTotalPerMember = activeCollections.reduce((acc, c) => acc + (c.contributionPerMember || 0), 0);
  const activeDivBeneficiariesCount = activeCollections.length;

  const groupedByCollectionType = activeCollections.reduce((acc, c) => {
    const typeLabel = c.collectionType === "special" ? "Special Collection" : "General Collection";
    if (!acc[typeLabel]) {
       acc[typeLabel] = {
          items: [],
          totalPerMember: 0,
          totalAmount: 0
       };
    }
    acc[typeLabel].items.push(c);
    acc[typeLabel].totalPerMember += (c.contributionPerMember || 0);
    acc[typeLabel].totalAmount += (c.amount || 0);
    return acc;
  }, {});

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6 animate-fadeIn">


      {collectionsLoading ? (
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
          <CardHeader className="pb-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600">
             <Skeleton height={28} width={250} borderRadius="0.5rem" />
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex gap-2 mb-4">
               <Skeleton height={40} width={100} borderRadius="20px" />
               <Skeleton height={40} width={100} borderRadius="20px" />
               <Skeleton height={40} width={100} borderRadius="20px" />
            </div>
            <div className="grid gap-4 mt-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} height={80} borderRadius="1rem" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : collections && collections.length > 0 ? (
        !activeTab ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {divisions.map((div) => {
              const divCollections = collectionsByDivision[div];
              const beneficiariesCount = divCollections.length;
              const totalAmount = divCollections.reduce((acc, c) => acc + (c.amount || 0), 0);
              const totalPerMember = divCollections.reduce((acc, c) => acc + (c.contributionPerMember || 0), 0);

              return (
                <Card 
                  key={div} 
                  onClick={() => setActiveTab(div)}
                  className="rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 hover:border-blue-200 cursor-pointer transition-all duration-300 bg-white dark:bg-gray-800 overflow-hidden group hover:-translate-y-1"
                >
                  <CardContent className="p-0">
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/40 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 shadow-inner">
                          <Globe className="w-6 h-6 text-blue-600 dark:text-blue-400 group-hover:text-white transition-colors" />
                        </div>
                        <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 border-none px-3 py-1 font-bold shadow-sm">{beneficiariesCount} {beneficiariesCount === 1 ? 'Beneficiary' : 'Beneficiaries'}</Badge>
                      </div>
                      <h3 className="text-xl font-black text-gray-800 dark:text-gray-100 mb-2 truncate" title={div}>{div} Division</h3>
                      
                      <div className="flex flex-col gap-3 mt-5 pt-5 border-t border-gray-100 dark:border-gray-700/60">
                         <div className="flex justify-between items-center">
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Collection</span>
                            <span className="font-black text-gray-800 dark:text-gray-200">₹{totalAmount.toLocaleString()}</span>
                         </div>
                         <div className="flex justify-between items-center bg-gray-50/80 dark:bg-gray-800/50 -mx-3 px-3 py-2 rounded-xl">
                            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Per Member</span>
                            <span className="font-black text-blue-600 dark:text-blue-400 text-lg">₹{totalPerMember.toLocaleString()}</span>
                         </div>
                      </div>
                    </div>
                    <div className="bg-gray-50/50 dark:bg-gray-800/80 p-3.5 text-center border-t border-gray-100 dark:border-gray-700/50 text-[12px] font-bold text-blue-600 dark:text-blue-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors uppercase tracking-widest flex items-center justify-center gap-2">
                      View Collections <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden animate-slideUp">
            <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
            
            <CardHeader className="p-6 flex flex-row flex-wrap sm:flex-nowrap items-start justify-between border-b border-gray-50 dark:border-gray-800 gap-4">
              <div className="flex flex-col gap-2 w-full sm:w-auto">
                <button 
                  onClick={() => setActiveTab("")} 
                  className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-blue-600 transition-colors w-fit mb-1 bg-gray-50 hover:bg-blue-50 px-3 py-1.5 rounded-full"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                  Back to Divisions
                </button>
                <CardTitle className="text-[22px] font-black text-gray-800 dark:text-gray-100 flex items-center gap-2">
                   {activeTab} Division
                </CardTitle>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
                    <Users className="w-4 h-4 text-blue-500" />
                    <span><strong className="text-gray-800 dark:text-gray-200">{activeDivBeneficiariesCount}</strong> Beneficiaries</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-bold bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 px-4 py-1.5 rounded-full border border-blue-100 dark:border-blue-800 shadow-sm">
                    Total Payable: ₹{activeDivTotalPerMember?.toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-start sm:items-end gap-3 min-w-[140px] w-full sm:w-auto pt-2">
                <button
                  onClick={() => setShowPayModal(true)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-[14px] shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <MdPayments className="w-5 h-5" /> Pay Division Collection
                </button>
              </div>
            </CardHeader>

            <CardContent className="p-6 bg-gray-50/30 dark:bg-gray-900/20">
               <div className="flex flex-col gap-6">
                  {Object.entries(groupedByCollectionType).map(([typeLabel, group]) => (
                    <div key={typeLabel} className="flex flex-col gap-3">
                       <div className="flex items-center justify-between px-2 pt-2">
                         <h3 className="text-[16px] font-black text-gray-800 dark:text-gray-100 flex items-center gap-2 uppercase tracking-wide">
                           <span className={`w-2 h-5 rounded-full ${typeLabel.includes('Special') ? 'bg-[#8326D8]' : 'bg-blue-500'}`}></span>
                           {typeLabel}
                         </h3>
                         <div className="bg-blue-50 dark:bg-blue-900/30 px-4 py-1.5 rounded-xl border border-blue-100 dark:border-blue-800/50 shadow-sm">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mr-2">Total per member:</span>
                            <span className="text-[15px] font-black text-blue-700 dark:text-blue-400">₹{group.totalPerMember.toLocaleString()}</span>
                         </div>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {group.items.map((collection) => (
                           <div
                             key={collection._id}
                             onClick={() => setSelectedCollection(collection)}
                             className="group flex flex-col p-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 rounded-2xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-blue-200 dark:hover:border-blue-900/50 cursor-pointer transition-all duration-300"
                           >
                             <div className="flex items-center gap-4">
                               <Avatar className="w-[42px] h-[42px] shadow-sm border border-gray-50 dark:border-gray-700">
                                 <AvatarImage src={collection.beneficiaryId?.profilePhoto} />
                                 <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-xs">
                                   {(collection.beneficiaryId?.name || "NA").split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                                 </AvatarFallback>
                               </Avatar>
                               <div className="flex flex-col justify-center flex-1 min-w-0">
                                 <h3 className="font-bold text-gray-900 dark:text-gray-100 text-[14px] uppercase tracking-wide leading-none mb-1.5 group-hover:text-blue-600 transition-colors truncate">
                                   {collection.beneficiaryId?.name || "Unknown"}
                                 </h3>
                                 <div className="flex items-center gap-2">
                                   <span className="text-[10px] uppercase font-mono text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded-md leading-none">
                                     {collection.beneficiaryId?.sfaId || "N/A"}
                                   </span>
                                   <span className="text-gray-300 dark:text-gray-600 text-[8px]">•</span>
                                   <span className="text-[10px] font-bold text-[#EA4335] uppercase tracking-wide truncate max-w-[120px]">
                                     Reason: {collection.caseType || collection.collectionType || 'General'}
                                   </span>
                                 </div>
                               </div>
                             </div>
                           </div>
                         ))}
                       </div>
                    </div>
                  ))}
               </div>
            </CardContent>
          </Card>
        )
      ) : (
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
          <CardContent className="p-12 flex flex-col items-center justify-center text-center">
            <Globe className="w-16 h-16 text-gray-200 dark:text-gray-700 mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">No Global Collections</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
              There are no active global collections going on at the moment.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Manual Payment Modal remains the same */}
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
                 <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                 Global Collection Details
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
                 <Avatar className="w-16 h-16 border-4 border-blue-100 dark:border-blue-900/50 shadow-sm">
                    <AvatarImage src={selectedCollection.beneficiaryId?.profilePhoto} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-xl">
                      {(selectedCollection.beneficiaryId?.name || "NA").split(" ").map((n) => n[0] || "").join("").toUpperCase().slice(0, 2)}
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
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                     <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Division</p>
                     <p className="font-medium text-gray-800 dark:text-gray-200">{selectedCollection.division?.name || 'N/A'}</p>
                  </div>
                  {selectedCollection.initiatedBy && (
                     <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                        <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Initiated By</p>
                        <p className="font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-blue-500" />
                          Divisional Admin ({selectedCollection.initiatedBy?.name})
                        </p>
                     </div>
                  )}
                  
                  <div className="col-span-1 md:col-span-2 bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50 mt-2">
                     <h4 className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 mb-3 tracking-wider">Collection Category</h4>
                     <div className="flex flex-col gap-2 mb-2">
                        <p className="text-sm font-black text-purple-800 dark:text-purple-200 uppercase tracking-wide">
                           {selectedCollection.collectionType === "special" ? "Special Collection" : "General Collection"}
                        </p>
                        {selectedCollection.isGlobal && (
                          <p className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase flex items-center gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
                             Global Collection
                          </p>
                        )}
                        <p className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase flex items-center gap-2">
                           <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                           Reason: {selectedCollection.caseType || selectedCollection.collectionType || 'General'}
                        </p>
                     </div>
                     {selectedCollection.reason ? (
                       <div className="mt-4 pt-4 border-t border-blue-100 dark:border-blue-800/50">
                         <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">Additional Application Description</p>
                         <p className="font-medium text-gray-800 dark:text-gray-200 text-sm leading-relaxed">{selectedCollection.reason}</p>
                       </div>
                     ) : null}
                  </div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-900/20 dark:via-gray-900 dark:to-indigo-900/20 rounded-2xl p-5 border border-blue-100 dark:border-blue-800/50 flex items-center justify-between shadow-sm">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Collection Amount</span>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">Pending Payment Due</span>
                </div>
                <span className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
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
