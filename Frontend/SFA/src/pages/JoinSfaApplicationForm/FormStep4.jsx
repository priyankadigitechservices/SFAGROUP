import { useFormContext, Controller, useWatch } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function FormStep4() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();

  const skipBanking = useWatch({
    control,
    name: "skipBanking",
  });

  return (
    <>
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">
          Step 4: Banking Details
        </CardTitle>
        <CardDescription className="text-md text-red-600 font-bold">
          Note: This information is required for financial aid (help) payouts. Please ensure accuracy.
        </CardDescription>
        <br />
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Skip for Now Option */}
        <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg border border-gray-200 transition-all hover:bg-gray-100">
          <Controller
            name="skipBanking"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="skipBanking"
                checked={field.value}
                onCheckedChange={field.onChange}
                className="mt-1"
              />
            )}
          />
          <div className="grid gap-1.5 leading-none">
            <label
              htmlFor="skipBanking"
              className="text-sm font-bold uppercase tracking-tight text-gray-700 cursor-pointer"
            >
              Skip for Now (Fill Later)
            </label>
            <p className="text-xs text-gray-500 font-medium">
              I will provide my banking details later from my profile settings. 
              <span className="block italic text-gray-400 mt-1">Note: This is required for financial aid payouts.</span>
            </p>
          </div>
        </div>

        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-500 ${skipBanking ? 'opacity-40 grayscale-0 pointer-events-none filter blur-[0.3px]' : 'opacity-100'}`}>
          {/* Account Holder Name */}
          <div className="space-y-2">
            <Label htmlFor="accountHolderName">
              Account Holder Name {!skipBanking && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="accountHolderName"
              placeholder="Name as per Bank Record"
              {...register("accountHolderName", {
                required: !skipBanking ? "Account holder name is required" : false,
              })}
            />
            {errors.accountHolderName && (
              <p className="text-sm text-red-500">
                {errors.accountHolderName.message}
              </p>
            )}
          </div>

          {/* Bank Name */}
          <div className="space-y-2">
            <Label htmlFor="bankName">
              Bank Name {!skipBanking && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="bankName"
              placeholder="e.g. State Bank of India"
              {...register("bankName", {
                required: !skipBanking ? "Bank name is required" : false,
              })}
            />
            {errors.bankName && (
              <p className="text-sm text-red-500">
                {errors.bankName.message}
              </p>
            )}
          </div>

          {/* Account Number */}
          <div className="space-y-2">
            <Label htmlFor="accountNo">
              Account Number {!skipBanking && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="accountNo"
              placeholder="Enter your account number"
              {...register("accountNo", {
                required: !skipBanking ? "Account number is required" : false,
                pattern: {
                  value: /^[0-9]+$/,
                  message: "Account number must contain only digits",
                },
              })}
            />
            {errors.accountNo && (
              <p className="text-sm text-red-500">
                {errors.accountNo.message}
              </p>
            )}
          </div>

          {/* IFSC Code */}
          <div className="space-y-2">
            <Label htmlFor="ifscCode">
              IFSC Code {!skipBanking && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="ifscCode"
              placeholder="e.g. SBIN0001234"
              {...register("ifscCode", {
                required: !skipBanking ? "IFSC code is required" : false,
                pattern: {
                  value: /^[A-Z]{4}0[A-Z0-9]{6}$/,
                  message: "Invalid IFSC code format (e.g. SBIN0001234)",
                },
              })}
              onChange={(e) => {
                e.target.value = e.target.value.toUpperCase();
              }}
            />
            {errors.ifscCode && (
              <p className="text-sm text-red-500">
                {errors.ifscCode.message}
              </p>
            )}
          </div>

          {/* Branch Name */}
          <div className="space-y-2">
            <Label htmlFor="branchName">
              Branch Name {!skipBanking && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="branchName"
              placeholder="e.g. Lucknow Main Branch"
              {...register("branchName", {
                required: !skipBanking ? "Branch name is required" : false,
              })}
            />
            {errors.branchName && (
              <p className="text-sm text-red-500">
                {errors.branchName.message}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </>
  );
}
