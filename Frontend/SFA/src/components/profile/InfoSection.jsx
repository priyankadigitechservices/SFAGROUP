import React from "react";

export function HrmsField({ label, value, icon }) {
  return (
    <div className="px-4 py-2.5 bg-white">
      <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#6b7a99] mb-0.5">
        {icon}{label}
      </span>
      <p className="text-sm font-bold text-[#1a2b4a] truncate">{value || '—'}</p>
    </div>
  );
}

export function InfoRow({ label, value, badge = false, subtext = null }) {
  return (
    <div className="flex justify-between items-center px-4 py-2.5 border-b border-[#eff2f8] last:border-0 bg-white hover:bg-[#fafbfe] transition-colors">
      <span className="text-[11px] font-bold text-[#6b7a99] uppercase tracking-wider shrink-0 mr-4">{label}</span>
      <div className="flex flex-col items-end">
        {badge ? (
          <span className="text-[10px] font-black text-[#1a3a6b] bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-sm uppercase tracking-widest">
            {value || 'N/A'}
          </span>
        ) : (
          <span className="text-[12px] font-bold text-[#1a2b4a] text-right">{value || '—'}</span>
        )}
        {subtext && (
          <span className="text-[9px] font-black text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-sm uppercase mt-1 tracking-wider border border-orange-100">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}
