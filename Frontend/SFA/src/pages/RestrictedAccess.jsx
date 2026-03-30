import React from 'react';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/redux/slice/authSlice';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ban, History, ShieldAlert, LogOut, Mail, Phone, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useUser from "@/hook/getUser";
import useAuth from "@/hook/authHook";

export default function RestrictedAccess() {
  const { isActive } = useSelector(selectAuth);
  const { data: user } = useUser();
  const { logoutMutation } = useAuth();
  const navigate = useNavigate();

  if (isActive !== false) {
    return null; // Don't show if active
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-6">
        {/* Warning Banner */}
        <div className="bg-rose-100 border-l-4 border-rose-500 p-4 rounded-r-lg shadow-sm">
          <div className="flex items-center gap-3 text-rose-800">
            <ShieldAlert className="w-6 h-6 flex-shrink-0" />
            <div>
              <p className="font-bold uppercase tracking-tight">Administrative Restriction Active</p>
              <p className="text-sm opacity-90">Your account functionality has been limited by the system administrator.</p>
            </div>
          </div>
        </div>

        <Card className="border-rose-100 shadow-xl overflow-hidden">
          <CardHeader className="bg-white border-b border-slate-100 pb-8 pt-10 text-center">
            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-rose-100 shadow-inner">
               <Ban className="w-10 h-10 text-rose-500" />
            </div>
            <CardTitle className="text-2xl font-black text-slate-800 uppercase tracking-tighter">
              Restricted Mode
            </CardTitle>
            <CardDescription className="text-slate-500 font-medium max-w-sm mx-auto">
               Your account is currently in "Audit Only" mode. You can view your history but cannot perform new actions.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-0">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Profile Overview */}
              <div className="p-6 border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50/50">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Account Profile</h4>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-sm">
                      <Mail className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="truncate">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Email</p>
                      <p className="text-xs font-bold text-slate-700 truncate">{user?.email || 'Loading...'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-sm">
                      <Phone className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Phone</p>
                      <p className="text-xs font-bold text-slate-700">{user?.phone || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Blocks */}
              <div className="p-6 space-y-4 bg-white">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Available Services</h4>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-between h-12 border-slate-200 hover:border-blue-200 hover:bg-blue-50 group transition-all"
                  onClick={() => navigate("/member/history")}
                >
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-slate-400 group-hover:text-blue-500" />
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Membership History</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-300" />
                </Button>

                <Button 
                  variant="outline" 
                  className="w-full justify-between h-12 border-rose-100 hover:bg-rose-50 group text-rose-600 border-dashed"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  <div className="flex items-center gap-2">
                    <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold uppercase tracking-widest">Sign Out Securely</span>
                  </div>
                </Button>
              </div>
            </div>
            
            <div className="bg-slate-900 p-4 text-center">
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                System Log: Access restriction enforced by HQ Administrative Protocol
              </p>
            </div>
          </CardContent>
        </Card>
        
        <p className="text-center text-xs text-slate-400 font-medium">
          If you believe this is an error, please contact your Divisional HQ Admin.
        </p>
      </div>
    </div>
  );
}
