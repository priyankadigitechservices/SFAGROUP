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
  Ban
} from 'lucide-react';
import { format } from 'date-fns';

const MembershipTimeline = ({ timeline }) => {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-gray-400">
        <FileText className="w-12 h-12 mb-2 opacity-50" />
        <p>No membership history found.</p>
      </div>
    );
  }

  const getStatusColor = (status, type, isActive) => {
    if (type === 'account_status') {
      return isActive 
        ? 'bg-emerald-50 text-emerald-600 border-emerald-200 shadow-emerald-50' 
        : 'bg-rose-50 text-rose-600 border-rose-200 shadow-rose-50';
    }
    
    const s = status?.toLowerCase();
    if (s === 'approved' || s === 'active') return 'bg-green-100 text-green-600 border-green-200';
    if (s === 'rejected' || s === 'withdrawn') return 'bg-red-100 text-red-600 border-red-200';
    if (s === 'pending') return 'bg-yellow-100 text-yellow-600 border-yellow-200';
    return 'bg-gray-100 text-gray-600 border-gray-200';
  };

  const getIcon = (type, status, isActive) => {
    if (type === 'account_status') {
      return isActive ? <ShieldCheck className="w-5 h-5" /> : <Ban className="w-5 h-5" />;
    }
    
    const s = status?.toLowerCase();
    
    if (type === 'membership') {
      return <UserCheck className="w-5 h-5" />;
    }
    
    // For Forms
    if (s === 'approved') return <CheckCircle className="w-5 h-5" />;
    if (s === 'rejected' || s === 'withdrawn') return <XCircle className="w-5 h-5" />;
    if (s === 'pending') return <Clock className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  return (
    <div className="relative pl-4 sm:pl-8 py-4 space-y-8">
      {/* Vertical Line */}
      <div className="absolute left-4 sm:left-8 top-0 bottom-0 w-0.5 bg-gray-200 -translate-x-1/2 transform"></div>

      {timeline.map((event, index) => {
        const isMembership = event.type === 'membership';
        const isAccountStatus = event.type === 'account_status';
        
        return (
          <motion.div 
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative flex items-start gap-4 sm:gap-6"
          >
            {/* Timeline Dot */}
            <div className={`
              relative z-10 flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-4 border-white shadow-sm shrink-0
              ${getStatusColor(event.status || event.formStatus, event.type, event.isActive)}
            `}>
              {getIcon(event.type, event.status || event.formStatus, event.isActive)}
            </div>

            {/* Content Card */}
            <div className={`flex-1 rounded-xl border p-4 transition-all hover:shadow-md ${isAccountStatus ? (event.isActive ? 'bg-emerald-50/30 border-emerald-100' : 'bg-rose-50/30 border-rose-100') : 'bg-white border-gray-100 shadow-sm'}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                <h3 className={`font-bold text-base sm:text-lg ${isAccountStatus ? (event.isActive ? 'text-emerald-800' : 'text-rose-800') : 'text-gray-800'}`}>
                  {event.eventTitle}
                </h3>
                <span className="text-xs text-gray-400 font-medium flex items-center gap-1 mt-1 sm:mt-0">
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(event.createdAt || event.joiningDate), 'PPP')}
                </span>
              </div>

              {isAccountStatus ? (
                // Account Status Details
                <div className="space-y-3">
                  <div className="bg-white/80 p-3 rounded-lg border border-slate-100 shadow-sm italic">
                    <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                       "{event.reason}"
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1.5 bg-slate-100/50 px-2 py-1 rounded">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Scope: {event.period}</span>
                    </div>
                  </div>
                </div>
              ) : isMembership ? (
                // Membership Details
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">Membership ID:</span>
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-mono">
                      {event.membershipId}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-400 font-medium uppercase tracking-tighter">Current Status:</span>
                      <p className={`font-bold capitalize ${event.status === 'active' ? 'text-green-600' : 'text-gray-600'}`}>
                        {event.status}
                      </p>
                    </div>
                    {event.endDate && (
                      <div>
                        <span className="text-gray-400 font-medium uppercase tracking-tighter">Terminated At:</span>
                        <p className="font-bold">{format(new Date(event.endDate), 'PP')}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Form Details
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className={`px-2 py-0.5 rounded-full border font-bold ${getStatusColor(event.formStatus)}`}>
                      {event.formStatus?.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200 font-medium">
                      Stage: {event.stage}
                    </span>
                  </div>
                  
                  {event.formId && (
                    <div className="text-[10px] text-gray-400 font-mono font-bold">
                      Ref: {event.formId}
                    </div>
                  )}

                  {event.note && (
                     <div className="mt-2 text-xs bg-red-50 p-2 rounded text-red-700 border border-red-100 flex items-start gap-2">
                       <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                       <p className="font-medium leading-relaxed">{event.note}</p>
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
