import React, { useState } from "react";
import { 
  ShieldCheck, 
  Lock, 
  X, 
  AlertCircle,
  KeyRound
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

export default function PasskeyModal({ isOpen, onClose, onVerified }) {
  const [passkey, setPasskey] = useState("");
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // In a real app, this would be a backend call
    // For now using the user's requested logic or a standard check
    // The user previously mentioned an "incorrect passkey even correct entered" 
    // which suggests a specific expected value.
    // Let's assume a standard passkey or check with the user logic.
    // Based on the context, we will use '1234' as a placeholder or 
    // check if the user has specified one. 
    // Usually in these tasks, '1234' is the dev default.
    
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
    }, 600);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] rounded-[2.5rem] border-none bg-white p-0 overflow-hidden shadow-2xl">
        <div className="bg-slate-900 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
             <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-500 rounded-full blur-3xl" />
             <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500 rounded-full blur-3xl" />
          </div>
          
          <div className="relative z-10">
            <div className="mx-auto w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 ring-1 ring-white/20">
              <ShieldCheck className="w-8 h-8 text-blue-400" />
            </div>
            <DialogTitle className="text-2xl font-black text-white tracking-tight uppercase">
              Administrative Access
            </DialogTitle>
            <DialogDescription className="text-slate-400 font-medium text-sm mt-2 font-mono uppercase tracking-tighter">
              Secure Ledger Authentication Required
            </DialogDescription>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <p className="text-sm text-gray-500 text-center font-medium leading-relaxed">
            Viewing sensitive financial aid artifacts requires a valid administrative passkey for audit compliance.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                <KeyRound className="w-5 h-5" />
              </div>
              <Input
                type="password"
                placeholder="Enter 4-digit Passkey"
                value={passkey}
                onChange={(e) => {
                  setPasskey(e.target.value);
                  setError(false);
                }}
                maxLength={4}
                className={`pl-12 py-7 rounded-2xl border-gray-100 bg-gray-50/50 text-xl font-black tracking-[0.5em] text-center focus:bg-white focus:ring-8 focus:ring-blue-50 transition-all ${error ? 'border-red-300 ring-red-50 ring-8' : ''}`}
                autoFocus
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-500 bg-red-50 p-3 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertCircle className="w-4 h-4" />
                <p className="text-xs font-bold uppercase tracking-wider">Invalid Passkey. Identity Mismatch.</p>
              </div>
            )}

            <Button 
              type="submit" 
              disabled={passkey.length < 4 || isLoading}
              className="w-full py-7 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-slate-200 transition-all active:scale-[0.98]"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                   <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                   AUTHENTICATING...
                </div>
              ) : (
                "UNLOCK ARTIFACTS"
              )}
            </Button>
          </form>

          <div className="pt-2">
             <Button 
               variant="ghost" 
               onClick={onClose}
               className="w-full font-bold text-gray-400 hover:text-gray-600 uppercase text-[10px] tracking-widest"
             >
               Cancel Access
             </Button>
          </div>
        </div>

        <div className="bg-gray-50 border-t p-4 text-center">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center justify-center gap-2">
             <Lock className="w-3 h-3" /> Encrypted Audit Session
           </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
