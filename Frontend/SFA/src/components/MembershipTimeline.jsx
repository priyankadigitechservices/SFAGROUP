import React from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Clock, 
  FileText, 
  XCircle, 
  UserCheck, 
  AlertCircle,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  Ban,
  Fingerprint,
} from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

const MembershipTimeline = ({ timeline }) => {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-300 border border-dashed border-[#d0daea] rounded-sm bg-[#fafbfe]">
        <FileText className="w-12 h-12 mb-3 opacity-20" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em]">Zero Historical Records Found</p>
      </div>
    );
  }

  const getStatusColor = (status, type, isActive) => {
    if (type === 'account_status') {
      return isActive 
        ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
        : 'bg-rose-50 text-rose-600 border-rose-200';
    }
    
    const s = status?.toLowerCase();
    if (s === 'approved' || s === 'active') return 'bg-[#1a3a6b] text-white border-[#1a3a6b]';
    if (s === 'rejected' || s === 'withdrawn') return 'bg-rose-600 text-white border-rose-600';
    if (s === 'pending') return 'bg-orange-500 text-white border-orange-500';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const getIcon = (type, status, isActive) => {
    if (type === 'account_status') {
      return isActive ? <ShieldCheck className="w-4 h-4" /> : <Ban className="w-4 h-4" />;
    }
    const s = status?.toLowerCase();
    if (type === 'membership') return <UserCheck className="w-4 h-4" />;
    if (s === 'approved') return <CheckCircle className="w-4 h-4" />;
    if (s === 'rejected' || s === 'withdrawn') return <XCircle className="w-4 h-4" />;
    if (s === 'pending') return <Clock className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  return (
    <div className="relative pl-6 sm:pl-10 py-6 space-y-10">
      {/* Institutional Vertical Line */}
      <div className="absolute left-6 sm:left-10 top-0 bottom-0 w-px bg-[#d0daea] -translate-x-1/2 transform"></div>

      {timeline.map((event, index) => {
        const isMembership = event.type === 'membership';
        const isAccountStatus = event.type === 'account_status';
        
        return (
          <motion.div 
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="relative flex items-start gap-4 sm:gap-8"
          >
            {/* Timeline Dot (Institutional Box) */}
            <div className={`
              relative z-10 flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-sm border-2 border-white shadow-md shrink-0
              ${getStatusColor(event.status || event.formStatus, event.type, event.isActive)}
            `}>
              {getIcon(event.type, event.status || event.formStatus, event.isActive)}
            </div>

            {/* Content Card (Audit Box Pattern) */}
            <div className={`flex-1 rounded-sm border p-5 transition-all hover:border-[#1a3a6b] group ${isAccountStatus ? (event.isActive ? 'bg-emerald-50/20 border-emerald-100' : 'bg-rose-50/20 border-rose-100') : 'bg-white border-[#d0daea] shadow-sm'}`}>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                   <div className="w-1 h-3 bg-[#1a3a6b] rounded-full group-hover:bg-orange-500 transition-colors"></div>
                   <h3 className={`font-black text-xs sm:text-[13px] uppercase tracking-tight ${isAccountStatus ? (event.isActive ? 'text-emerald-800' : 'text-rose-800') : 'text-[#1a3a6b]'}`}>
                     {event.eventTitle}
                   </h3>
                </div>
                <span className="text-[9px] font-black uppercase text-[#8ba3c7] tracking-[0.15em] flex items-center gap-1.5 shrink-0">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(event.createdAt || event.joiningDate), 'dd MMM yyyy').toUpperCase()}
                </span>
              </div>

              {isAccountStatus ? (
                // Account Status Details
                <div className="space-y-3">
                  <div className="bg-white p-3 border border-[#d0daea] rounded-sm shadow-sm">
                    <p className="text-[11px] font-bold text-slate-600 leading-loose uppercase tracking-wide italic">
                       {event.reason}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 bg-[#f0f4fa] px-2 py-1 rounded-sm border border-[#d0daea]">
                      <Clock className="w-3 h-3 text-[#1a3a6b]" />
                      <span className="text-[9px] font-black text-[#1a3a6b] uppercase tracking-widest">Scope: {event.period}</span>
                    </div>
                  </div>
                </div>
              ) : isMembership ? (
                // Membership Details
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                    <div className="flex flex-col">
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Institutional ID</span>
                       <span className="text-[11px] font-black text-[#1a3a6b] font-mono tracking-widest bg-slate-50 px-2 py-1 border border-[#d0daea] rounded-sm">
                         {event.membershipId}
                       </span>
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Status Filing</span>
                       <Badge className={`rounded-sm text-[8px] font-black uppercase tracking-widest px-3 h-6 ${event.status === 'active' ? 'bg-[#1a3a6b] text-white' : 'bg-slate-100 text-slate-400 border-none'}`}>
                         {event.status}
                       </Badge>
                    </div>
                    {event.endDate && (
                      <div className="flex flex-col">
                         <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest mb-1">Termination Date</span>
                         <span className="text-[11px] font-black text-rose-700 uppercase">{format(new Date(event.endDate), 'dd MMM yyyy')}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Form Details
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <Badge variant="outline" className={`rounded-sm text-[9px] font-black uppercase tracking-widest px-2.5 h-6 ${
                       event.formStatus === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                       event.formStatus === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                       'bg-rose-50 text-rose-600 border-rose-100'
                    }`}>
                      {event.formStatus}
                    </Badge>
                    <div className="bg-[#f0f4fa] px-2.5 py-1 border border-[#d0daea] rounded-sm">
                      <span className="text-[9px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none">
                         Stage: {event.stage}
                      </span>
                    </div>
                  </div>
                  
                  {event.formId && (
                    <div className="flex items-center gap-1.5 opacity-50">
                       <Fingerprint className="w-3 h-3 text-slate-400" />
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] font-mono">Registry Ref: {event.formId}</span>
                    </div>
                  )}

                  {event.note && (
                     <div className="mt-2 bg-rose-50/50 p-4 rounded-sm border border-rose-100 flex items-start gap-3">
                       <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                       <p className="text-[10px] font-black text-rose-800 uppercase tracking-wide leading-loose">
                         ADMINISTRATIVE NOTICE: {event.note}
                       </p>
                     </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default MembershipTimeline;
