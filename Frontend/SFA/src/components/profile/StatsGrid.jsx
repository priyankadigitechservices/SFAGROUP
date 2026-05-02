import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StatsGrid({ stats, columns = 3 }) {
  const getGridClass = () => {
    switch (columns) {
      case 6: return "lg:grid-cols-3 xl:grid-cols-6";
      case 4: return "lg:grid-cols-4";
      default: return "lg:grid-cols-3";
    }
  };

  return (
    <div className={cn("grid gap-10 sm:grid-cols-2", getGridClass())}>
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <Card 
            key={stat.title} 
            onClick={stat.onClick}
            className={cn(
              "group border border-[#e8edf5] shadow-sm hover:shadow-md transition-all duration-300 rounded-sm overflow-hidden bg-white relative",
              stat.onClick ? "cursor-pointer active:scale-95" : ""
            )}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700 opacity-50" />
            
            <CardHeader className="flex flex-row items-center justify-between p-6 pb-2 relative z-10">
              <CardTitle className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 pt-1 leading-none">
                {stat.title}
              </CardTitle>
            </CardHeader>
            
            <CardContent className="px-6 pb-6 relative z-10">
              <div className={cn(
                "text-2xl font-black tracking-tight leading-none mb-6 tabular-nums",
                stat.color || "text-[#1a3a6b]"
              )}>
                {stat.value}
              </div>
              
              <div className="flex items-center justify-between">
                <div className={cn(
                  "w-10 h-10 rounded-sm flex items-center justify-center transition-all group-hover:scale-105 shadow-sm border border-[#e8edf5]",
                  stat.bg || "bg-slate-50",
                  stat.color || "text-[#1a3a6b]"
                )}>
                  <Icon className="h-5 w-5" strokeWidth={2.5} />
                </div>
                {stat.status && (
                  <div className="bg-orange-500 text-white rounded-sm px-2 py-1 font-black text-[8px] uppercase tracking-widest shadow-sm">
                    {stat.status}
                  </div>
                )}
              </div>
              
              <p className="text-[8px] text-slate-300 font-black mt-6 uppercase tracking-widest leading-none opacity-60">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
