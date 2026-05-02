import { Train, AlertCircle, Eye, EyeOff, ShieldCheck, Zap, ArrowRight, Lock, User, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { useForm } from "react-hook-form";
import useAuth from "../../hook/authHook";
import { useState } from "react";

export default function LoginForm() {
  const { loginMutation } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (data) => {
    loginMutation.mutate(data);
  };

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm();

  return (
    <div
      className="flex flex-col min-h-screen bg-[#1a3a6b]"
      style={{
        backgroundImage: "linear-gradient(rgba(26, 58, 107, 0.95), rgba(26, 58, 107, 0.9)), url('https://images.unsplash.com/photo-1690226610870-fef59feef9ea')",
        backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed"
      }}
    >
      <div className="flex-grow flex items-center justify-center p-6 sm:p-12 animate-fadeIn">
        <div className="w-full max-w-xl">
          <Card className="w-full shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-t-8 border-orange-500 rounded-sm bg-white overflow-hidden">
            <CardHeader className="space-y-6 text-center bg-[#fafbfe] p-10 lg:p-14 border-b border-slate-100">
              <div className="flex items-center justify-center">
                <div className="bg-[#1a3a6b] p-4 rounded-sm shadow-xl shadow-blue-900/40 group transition-transform hover:scale-110">
                  <Train className="h-8 w-8 text-orange-400 group-hover:rotate-12 transition-transform" />
                </div>
              </div>
              <div>
                <CardTitle className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tighter leading-none mb-3">
                  SFA Login
                </CardTitle>
                <div className="flex items-center justify-center gap-3 text-orange-500 font-black text-[10px] uppercase tracking-[0.3em]">
                   <ShieldCheck className="w-3.5 h-3.5" />
                   Secure Portal
                </div>
                <p className="text-[#6b7a99] font-black text-[9px] uppercase tracking-[0.2em] mt-6 opacity-60">
                   Authorized SFA Members only
                </p>
              </div>
            </CardHeader>

            <CardContent className="p-10 lg:p-14 space-y-10">
              {loginMutation.error && (
                <Alert variant="destructive" className="rounded-sm border-2 border-rose-100 bg-rose-50 p-6 flex gap-4">
                  <AlertCircle className="h-6 w-6 text-rose-500" />
                  <div>
                    <AlertTitle className="text-[11px] font-black uppercase tracking-widest text-rose-900">Access Denied</AlertTitle>
                    <AlertDescription className="text-[10px] font-black uppercase tracking-widest text-rose-600 mt-2 opacity-80 leading-relaxed">
                      {loginMutation.error.response?.data?.message || "Login failed. Please check your credentials."}
                    </AlertDescription>
                  </div>
                </Alert>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
                {/* Role Selection */}
                <div className="space-y-4">
                  <Label htmlFor="role" className="text-[10px] font-black text-[#6b7a99] uppercase tracking-[0.2em] ml-1">Select Role</Label>
                  <div className="relative group">
                    <select
                      id="role"
                      {...register("selectedRole", { required: "Role is required" })}
                      className="w-full bg-[#fafbfe] border border-[#d0daea] rounded-sm px-6 py-5 text-[11px] font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] outline-none transition-all uppercase tracking-widest shadow-inner cursor-pointer appearance-none"
                      defaultValue="Member"
                    >
                      <option value="Member">MEMBER</option>
                      <option value="HQ Admin">HQ ADMIN</option>
                      <option value="Division Admin">DIVISION ADMIN</option>
                      <option value="Zone Admin">ZONE ADMIN</option>
                      <option value="Collection Admin">COLLECTION ADMIN</option>
                      <option value="Master Admin">MASTER ADMIN</option>
                      <option value="General Committee Member">COMMITTEE MEMBER</option>
                      <option value="Central Committee Member">CENTRAL COMMITTEE</option>
                    </select>
                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-[#1a3a6b]" />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label htmlFor="email" className="text-[10px] font-black text-[#6b7a99] uppercase tracking-[0.2em] ml-1">SFA ID or Email</Label>
                  <div className="relative">
                     <User className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                     <Input
                       type="text"
                       id="email"
                       {...register("sfaId", { required: "ID is required" })}
                       placeholder="ENTER SFA ID OR EMAIL..."
                       className="w-full pl-14 pr-6 py-7 bg-[#fafbfe] border border-[#d0daea] rounded-sm text-[11px] font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] outline-none transition-all uppercase tracking-widest shadow-inner placeholder:opacity-30"
                     />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between ml-1">
                    <Label htmlFor="password" className="text-[10px] font-black text-[#6b7a99] uppercase tracking-[0.2em]">Password</Label>
                    <Link to="/forgot-password" size="sm" className="text-[9px] font-black text-[#1a3a6b] uppercase tracking-widest hover:text-orange-600 transition-colors">Recover Account?</Link>
                  </div>

                  <div className="relative group">
                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500 transition-colors" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      {...register("password", { required: "Password is required" })}
                      placeholder="••••••••••••"
                      className="w-full pl-14 pr-14 py-7 bg-[#fafbfe] border border-[#d0daea] rounded-sm text-sm font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] outline-none transition-all tracking-[0.3em] shadow-inner placeholder:opacity-30 group-hover:border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1a3a6b] transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="w-full h-16 bg-[#1a3a6b] hover:bg-orange-500 text-white rounded-sm font-black text-[12px] uppercase tracking-[0.4em] shadow-2xl transition-all duration-300 flex items-center justify-center gap-4 group"
                >
                  {loginMutation.isPending ? (
                    <div className="flex items-center gap-3">
                       <RefreshCw className="h-5 w-5 animate-spin" />
                       CHECKING CREDENTIALS...
                    </div>
                  ) : (
                    <>
                      LOGIN TO DASHBOARD
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform text-orange-400" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex flex-col space-y-6 bg-[#fafbfe] p-10 lg:p-12 border-t border-slate-100 text-center relative overflow-hidden">
              <div className="absolute left-0 bottom-0 w-24 h-24 bg-[#1a3a6b] opacity-[0.02] -translate-x-12 translate-y-12 rotate-45"></div>
              <div className="text-[10px] font-black uppercase text-[#6b7a99] tracking-widest relative z-10">
                New to SFA?{" "}
                <Link to="/register" className="text-[#1a3a6b] hover:text-orange-600 font-black border-b-2 border-orange-500/20 hover:border-orange-500 transition-all ml-2">
                  Register Here
                </Link>
              </div>
              <div className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] leading-relaxed max-w-xs mx-auto relative z-10 italic">
                By logging in, you agree to the SFA Terms of Service & Privacy Policy
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ChevronDown(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="m6 9 6 6 6-6"/>
    </svg>
  );
}
