import React, { useState } from "react";
import { 
  ShieldCheck, 
  Lock, 
  X, 
  AlertCircle,
  KeyRound,
  Fingerprint,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export default function PasskeyModal({ isOpen, onClose, onVerified }) {
  const [passkey, setPasskey] = useState("");
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      if (passkey === "1234") {
        onVerified();
        setPasskey("");
        setError(false);
      } else {
        setError(true);
        setPasskey("");
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px] rounded-sm border-none bg-white p-0 overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
        <div className="bg-[#1a3a6b] p-10 text-center relative overflow-hidden border-b-8 border-orange-500">
          <div className="absolute top-0 left-0 w-full h-full opacity-5">
             <div className="absolute -top-10 -left-10 w-60 h-60 bg-orange-500 rounded-full blur-3xl animate-pulse" />
             <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-blue-400 rounded-full blur-3xl animate-pulse" />
          </div>
          
          <div className="relative z-10">
            <div className="mx-auto w-20 h-20 bg-white rounded-sm flex items-center justify-center mb-6 shadow-2xl transition-transform hover:rotate-12">
              <ShieldCheck className="w-10 h-10 text-[#1a3a6b]" />
            </div>
            <DialogTitle className="text-3xl font-black text-white tracking-tighter uppercase leading-none mb-3">
              Auth Lockdown
            </DialogTitle>
            <DialogDescription className="text-blue-200/60 font-black text-[10px] uppercase tracking-[0.4em]">
              CENTRAL LEDGER AUTHENTICATION
            </DialogDescription>
          </div>
        </div>

        <div className="p-12 space-y-10">
          <div className="space-y-4">
             <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
                <Fingerprint className="w-4 h-4 text-orange-500" /> IDENTITY VALIDATION
             </p>
             <p className="text-sm text-[#1a3a6b] font-bold leading-relaxed">
              Administrative credentials are required to decrypt and view sensitive escrow-level financial records.
             </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="relative group">
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#1a3a6b]/20 group-focus-within:text-orange-500 transition-colors">
                <KeyRound className="w-6 h-6" />
              </div>
              <Input
                type="password"
                placeholder="PROXIMITY PASSKEY"
                value={passkey}
                onChange={(e) => {
                  setPasskey(e.target.value);
                  setError(false);
                }}
                maxLength={4}
                className={cn(
                  "pl-16 h-20 rounded-sm border-[#d0daea] bg-[#fafbfe] text-3xl font-black tracking-[0.6em] text-center focus:bg-white focus:ring-1 focus:ring-[#1a3a6b] transition-all outline-none",
                  error ? 'border-orange-500 bg-orange-50' : ''
                )}
                autoFocus
              />
            </div>

            {error && (
              <div className="flex items-center gap-4 text-orange-600 bg-orange-50 p-5 rounded-sm border border-orange-100 animate-in fade-in slide-in-from-top-2 duration-400">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] leading-tight">Access Denied. Signature protocol mismatch detected.</p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={passkey.length < 4 || isLoading}
              className="w-full h-18 bg-[#1a3a6b] hover:bg-slate-900 disabled:opacity-50 text-white rounded-sm font-black text-[11px] uppercase tracking-[0.4em] shadow-2xl shadow-blue-900/30 transition-all active:scale-[0.98] flex items-center justify-center gap-4"
            >
              {isLoading ? (
                <>
                   <Activity className="w-5 h-5 animate-spin text-orange-400" />
                   VERIFYING...
                </>
              ) : (
                <>
                   <Lock className="w-4 h-4 text-orange-400" />
                   DECRYPT & UNLOCK
                </>
              )}
            </button>
          </form>

          <button 
            onClick={onClose}
            className="w-full font-black text-slate-400 hover:text-[#1a3a6b] uppercase text-[10px] tracking-[0.3em] transition-colors"
          >
            ABORT HANDSHAKE
          </button>
        </div>

        <div className="bg-[#fafbfe] border-t border-slate-100 p-6 text-center">
           <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] flex items-center justify-center gap-3">
             <ShieldCheck className="w-3 h-3 text-emerald-500" /> SFA QUANTUM ENCRYPTION ACTIVE
           </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
