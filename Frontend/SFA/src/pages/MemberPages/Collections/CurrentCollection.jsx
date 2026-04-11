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
  const currentRole = useSelector((state) => state.auth.currentRole);
  const [showPayModal, setShowPayModal] = React.useState(false);
  const [selectedCollection, setSelectedCollection] = React.useState(null);

  const {
    data: collections,
    isLoading: collectionsLoading,
  } = useQuery({
    queryKey: ["beneficiaryCollections", "active"],
    queryFn: () => getBeneficiaryCollections("active"),
    enabled: !!user && user?.membershipStatus === "approved",
  });

  const activeCollections = React.useMemo(() => 
    (collections || []).filter(c => c.status?.trim().toLowerCase() === "active"),
    [collections]
  );
  const specialCollections = activeCollections.filter(c => c.collectionType?.toLowerCase() === "special");
  const generalCollections = activeCollections.filter(c => c.collectionType?.toLowerCase() !== "special");

  const [paymentTotalAmount, setPaymentTotalAmount] = React.useState(0);

  const handlePayGroup = (amount) => {
    setPaymentTotalAmount(amount);
    setShowPayModal(true);
  };

  const renderCollectionGroup = (title, items, isSpecial) => {
    if (!items || items.length === 0) return null;

    const totalItems = items.length;
    const totalAmount = items.reduce((acc, c) => acc + (c.amount || 0), 0);

    const accentColorLine = isSpecial 
      ? "from-[#FF4C4C] via-[#FF7626] to-[#FFB020]" 
      : "from-[#B04CFF] via-[#DD45B3] to-[#ED3767]";
      
    const headerBg = isSpecial
      ? "from-orange-50/40 to-red-50/40 dark:from-orange-900/10 dark:to-red-900/10 border-orange-50 dark:border-orange-900/20"
      : "from-purple-50/40 to-pink-50/40 dark:from-purple-900/10 dark:to-pink-900/10 border-purple-50 dark:border-purple-900/20";
      
    const titleColor = isSpecial
      ? "text-[#E63946] dark:text-[#FF6666]"
      : "text-[#D019AE] dark:text-[#E85BCE]";
      
    const pillBg = isSpecial
      ? "bg-[#FFEDED] text-[#E63946]"
      : "bg-[#EFDBFF] text-[#A634FF]";
      
    const amountColor = isSpecial
      ? "text-[#E63946] dark:text-[#FF6666]"
      : "text-[#A527B7] dark:text-[#D565E5]";

    const btnColor = isSpecial
      ? "bg-[#E63946] hover:bg-[#C02E39] shadow-[0_4px_14px_0_rgba(230,57,70,0.39)]"
      : "bg-[#CB09B3] hover:bg-[#A60692] shadow-[0_4px_14px_0_rgba(203,9,179,0.39)]";

    return (
      <Card className="rounded-[2rem] shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden mb-6">
        <div className={`h-1.5 bg-gradient-to-r ${accentColorLine}`}></div>
        <CardHeader className={`p-6 bg-gradient-to-r ${headerBg} flex flex-row flex-wrap sm:flex-nowrap items-start justify-between border-b gap-4`}>
          <div className="flex flex-col gap-1.5 w-full sm:w-auto">
            <CardTitle className={`text-[19px] font-black ${titleColor} uppercase tracking-tight`}>
              {title}
            </CardTitle>
            <p className="text-[13px] font-medium text-gray-500 dark:text-gray-400">
              {isSpecial ? "High-priority emergency health collections" : "Standard scheduled beneficiary collections"}
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-3 min-w-[140px] w-full sm:w-auto">
            <div className="flex flex-col items-start sm:items-end w-full">
              <span className={`${pillBg} font-black tracking-wide text-[9px] uppercase px-2.5 py-1 rounded-full mb-0.5`}>
                Collection for {totalItems} {totalItems === 1 ? "Beneficiary" : "Beneficiaries"}
              </span>
              <span className={`text-[26px] font-black ${amountColor} leading-tight`}>
                ₹{totalAmount.toLocaleString()}
              </span>
            </div>
            {!["Division Admin", "HQ Admin", "Master Admin", "Zone Admin"].includes(currentRole) && (
              <button
                onClick={() => handlePayGroup(totalAmount)}
                className={`w-full sm:w-auto px-6 py-2.5 text-white rounded-[14px] font-black text-[13px] transition-all flex items-center justify-center gap-2 active:scale-95 ${btnColor}`}
              >
                <MdPayments className="w-4 h-4" /> Pay {isSpecial ? "Special" : "General"}
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-6">
           <div className="flex flex-col gap-4">
              {items.map((collection) => (
                <div
                  key={collection._id}
                  onClick={() => setSelectedCollection(collection)}
                  className="group flex flex-col md:flex-row md:items-center justify-between p-5 bg-white dark:bg-gray-800 border-2 border-transparent dark:border-transparent rounded-[1.5rem] shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-gray-100 dark:hover:border-gray-700/60 cursor-pointer transition-all duration-300 ring-1 ring-gray-100 dark:ring-gray-800"
                >
                  <div className="flex items-center gap-4">
                    <Avatar className={`w-[52px] h-[52px] shadow-sm border-2 ${isSpecial ? 'border-red-100 dark:border-red-900/50' : 'border-purple-100 dark:border-purple-900/50'}`}>
                      <AvatarImage src={collection.beneficiaryId?.profilePhoto} />
                      <AvatarFallback className={`${isSpecial ? 'bg-red-500' : 'bg-[#6B46C1]'} text-white font-black text-sm`}>
                        {collection.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col justify-center">
                      <h3 className="font-black text-gray-900 dark:text-gray-100 text-[15px] uppercase tracking-wide leading-none mb-1.5">
                        {collection.beneficiaryId?.name || "Unknown"}
                      </h3>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 leading-none">
                          {collection.beneficiaryId?.sfaId || "N/A"}
                        </span>
                        <span className={`text-[8.5px] font-black tracking-widest px-1.5 py-0.5 rounded-[4px] uppercase leading-none bg-[#E6F4EA] text-[#1E8E3E] border border-[#CEEAD6]`}>
                          {collection.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest ${isSpecial ? 'text-red-500' : 'text-[#8326D8] dark:text-[#A75CEB]'}`}>
                          {isSpecial ? "Special Priority" : "General Routine"}
                        </span>
                        <span className="text-gray-300 dark:text-gray-600 text-[8px]">•</span>
                        <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">
                          Reason: {collection.caseType || collection.collectionType || 'General'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-5 md:mt-0 pt-5 md:pt-0 border-t md:border-t-0 border-gray-100 dark:border-gray-800 flex items-center justify-between md:justify-end gap-10">
                     {collection.initiatedBy && (
                       <div className="flex flex-col text-left md:text-right">
                         <span className="text-[9px] font-black text-gray-400/80 uppercase tracking-widest mb-1">Initiated By</span>
                         <span className="text-[12px] font-bold text-gray-600 dark:text-gray-300">
                           Div. Admin <span className="text-blue-500">({collection.initiatedBy.name.split(' ')[0].toUpperCase()})</span>
                         </span>
                       </div>
                     )}
                     <div className="flex flex-col text-right min-w-[70px]">
                       <span className={`text-[9.5px] font-black uppercase tracking-widest mb-0.5 ${isSpecial ? 'text-red-400/80' : 'text-[#CB09B3]/60'}`}>Amount</span>
                       <span className={`text-[18px] font-black ${isSpecial ? 'text-[#E63946] dark:text-[#FF6666]' : 'text-[#8326D8] dark:text-[#A75CEB]'}`}>₹{collection.amount?.toLocaleString()}</span>
                     </div>
                  </div>
                </div>
              ))}
           </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6 animate-fadeIn pb-24">
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3.5 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 rounded-[1.2rem] shadow-inner border border-white dark:border-gray-700">
          <Wallet className="w-7 h-7 text-purple-600 dark:text-purple-400" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-3xl font-black bg-gradient-to-r from-purple-700 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent tracking-tight leading-none mb-1">
            Current Collections
          </h1>
          <p className="text-[13px] font-bold text-gray-400 dark:text-gray-500 tracking-wide uppercase">
            Active Beneficiary Allocations
          </p>
        </div>
      </div>

      <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-2xl font-medium leading-relaxed">
        Below are the active collections initiated by the administration. Collections have been professionally grouped by their operational category (General or Special) for clarity.
      </p>

      {collectionsLoading ? (
        <Card className="rounded-[2rem] shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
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
      ) : activeCollections.length > 0 ? (
        <div className="space-y-8">
          {renderCollectionGroup("Special Collections", specialCollections, true)}
          {renderCollectionGroup("General Collections", generalCollections, false)}
        </div>
      ) : (
        <Card className="rounded-[2.5rem] shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
          <CardContent className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mb-6 ring-4 ring-gray-50 dark:ring-gray-800">
              <Wallet className="w-12 h-12 text-gray-300 dark:text-gray-600" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-gray-100">No Active Collections</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3 font-medium max-w-sm">
              You're fully caught up! There are no pending beneficiary collections that require your attention right now.
            </p>
          </CardContent>
        </Card>
      )}

      {showPayModal && (
        <ManualPaymentModal
          onClose={() => setShowPayModal(false)}
          totalAmount={paymentTotalAmount}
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
                 <Avatar className={`w-16 h-16 border-4 shadow-sm ${selectedCollection.collectionType === 'special' ? 'border-red-100 dark:border-red-900/50' : 'border-purple-100 dark:border-purple-900/50'}`}>
                    <AvatarImage src={selectedCollection.beneficiaryId?.profilePhoto} />
                    <AvatarFallback className={`text-white font-bold text-xl ${selectedCollection.collectionType === 'special' ? 'bg-red-500' : 'bg-gradient-to-br from-purple-500 to-indigo-600'}`}>
                      {selectedCollection.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                    </AvatarFallback>
                 </Avatar>
                 <div>
                    <h3 className="text-xl font-black uppercase text-gray-900 dark:text-white leading-tight">{selectedCollection.beneficiaryId?.name}</h3>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-sm font-black text-gray-500 dark:text-gray-400">{selectedCollection.beneficiaryId?.sfaId}</span>
                      <Badge className="bg-[#E6F4EA] text-[#1E8E3E] hover:bg-[#E6F4EA] border-[#CEEAD6] text-[9px] uppercase font-black tracking-widest">
                        {selectedCollection.status}
                      </Badge>
                    </div>
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                     <p className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">Email</p>
                     <p className="font-bold text-[13px] text-gray-800 dark:text-gray-200 truncate">{selectedCollection.beneficiaryId?.email || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                     <p className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">Phone</p>
                     <p className="font-bold text-[13px] text-gray-800 dark:text-gray-200">{selectedCollection.beneficiaryId?.phone || 'N/A'}</p>
                  </div>
                  {selectedCollection.initiatedBy && (
                     <div className="col-span-1 md:col-span-2 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                        <p className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">Initiator</p>
                        <p className="font-bold text-[13px] text-gray-800 dark:text-gray-200 flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-500" />
                          Divisional Admin <span className="text-blue-600 dark:text-blue-400">({selectedCollection.initiatedBy?.name})</span>
                        </p>
                     </div>
                  )}
                  
                  <div className={`col-span-1 md:col-span-2 p-5 rounded-xl border mt-2 ${selectedCollection.collectionType === 'special' ? 'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/50' : 'bg-purple-50/50 dark:bg-purple-900/10 border-purple-100 dark:border-purple-800/50'}`}>
                     <h4 className="text-[10px] uppercase font-black text-gray-400 dark:text-gray-500 mb-3 tracking-widest">Category details</h4>
                     <div className="flex flex-col gap-2 mb-2">
                        <p className={`text-[15px] font-black uppercase tracking-wide ${selectedCollection.collectionType === 'special' ? 'text-red-600 dark:text-red-400' : 'text-purple-800 dark:text-purple-200'}`}>
                           {selectedCollection.collectionType === "special" ? "Special Emergency Collection" : "General Routine Collection"}
                        </p>
                        <p className="text-xs font-black text-orange-500 uppercase flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-orange-500 block"></span>
                           Reason: {selectedCollection.caseType || selectedCollection.collectionType || 'General'}
                        </p>
                     </div>
                     {selectedCollection.reason && (
                       <div className={`mt-4 pt-4 border-t ${selectedCollection.collectionType === 'special' ? 'border-red-200 dark:border-red-900/50' : 'border-purple-200 dark:border-purple-800/50'}`}>
                         <p className="text-[10px] uppercase font-black tracking-widest text-gray-500 mb-2">Application Description</p>
                         <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm leading-relaxed">{selectedCollection.reason}</p>
                       </div>
                     )}
                  </div>
              </div>
              <div className={`rounded-[1.5rem] p-6 border flex items-center justify-between shadow-md ${selectedCollection.collectionType === 'special' ? 'bg-gradient-to-br from-red-50 via-white to-orange-50 dark:from-red-900/20 dark:via-gray-900 dark:to-orange-900/20 border-red-100 dark:border-red-900/50 shadow-red-500/10' : 'bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-900/20 dark:via-gray-900 dark:to-pink-900/20 border-purple-100 dark:border-purple-800/50 shadow-purple-500/10'}`}>
                <div className="flex flex-col">
                  <span className="text-[13px] font-black uppercase tracking-widest text-gray-900 dark:text-gray-100">Collection Value</span>
                  <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 mt-1">Pending Payment Due</span>
                </div>
                <span className={`text-4xl font-black tracking-tight ${selectedCollection.collectionType === 'special' ? 'bg-gradient-to-r from-red-600 to-orange-500' : 'bg-gradient-to-r from-purple-600 to-pink-600'} bg-clip-text text-transparent`}>
                  ₹{selectedCollection.amount?.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="p-5 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/50 flex justify-end">
               <button onClick={() => setSelectedCollection(null)} className="px-8 py-3 rounded-xl font-black text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white transition-all shadow-sm active:scale-95">
                 Dimiss Details
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
