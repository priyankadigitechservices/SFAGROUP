import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Building, Landmark, User, CreditCard } from "lucide-react";

export default function BankingInfo({ formData }) {
  if (!formData) return null;

  return (
    <Card className="mt-6 border border-emerald-100 shadow-sm overflow-hidden group hover:shadow-md transition-all">
      <CardHeader className="bg-emerald-50/50 py-4 px-6 border-b border-emerald-100">
        <CardTitle className="text-lg font-bold text-emerald-800 flex items-center gap-2">
          <Landmark className="h-5 w-5 text-emerald-600" />
          Banking Details (for Payout)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <BankingField
            label="Account Holder Name"
            value={formData.accountHolderName}
            icon={User}
          />
          <BankingField
            label="Bank Name"
            value={formData.bankName}
            icon={Building}
          />
          <BankingField
            label="Account Number"
            value={formData.accountNo}
            icon={CreditCard}
          />
          <BankingField
            label="IFSC Code"
            value={formData.ifscCode}
            icon={Landmark}
          />
          <BankingField
            label="Branch Name"
            value={formData.branchName}
            icon={Building}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function BankingField({ label, value, icon: Icon }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] uppercase font-black tracking-widest text-gray-400 flex items-center gap-1.5">
        <Icon className="h-3 w-3" />
        {label}
      </p>
      <p className="text-sm font-bold text-gray-800 break-words">
        {value || "Not specified"}
      </p>
    </div>
  );
}
