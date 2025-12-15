import { Controller, useFormContext } from "react-hook-form";
import { Upload } from "lucide-react";
import {
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

function FormStep2() {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const renderFileInput = (name, label) => (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label} <span className="text-red-500">*</span>
      </Label>
      <Controller
        name={name}
        control={control}
        rules={{ required: `${label} is required` }}
        render={({ field: { onChange, value, ref } }) => (
          <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
            <Upload className="h-8 w-8 text-gray-400 mb-2" />
            <Input
              id={name}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                onChange(file);
              }}
              ref={ref}
            />
            <Label
              htmlFor={name}
              className="flex justify-center cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Choose File
            </Label>
            <p className="mt-2 text-sm text-gray-500">
              {value ? value.name : "No file chosen"}
            </p>
            {value && (
              <div className="mt-4 relative w-full max-w-md">
                <img
                  src={URL.createObjectURL(value)}
                  alt={`${label} Preview`}
                  className="w-full h-auto object-cover rounded-md"
                />
              </div>
            )}
          </div>
        )}
      />
      {errors[name] && (
        <p className="text-sm text-red-500">{errors[name].message}</p>
      )}
    </div>
  );

  return (
    <>
      <CardHeader>
        <CardTitle>Step 2: Upload Documents</CardTitle>
        <CardDescription>Please upload the required documents</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {/* Passport Photo - NOT REQUIRED */}
          <div className="space-y-2">
            <Label htmlFor="passportPhoto">
              Upload Passport Size Photo
            </Label>
            <Controller
              name="passportPhoto"
              control={control}
              rules={{}} // No validation - optional
              render={({ field: { onChange, value, ref } }) => (
                <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                  <Upload className="h-8 w-8 text-gray-400 mb-2" />
                  <Input
                    id="passportPhoto"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      onChange(file);
                    }}
                    ref={ref}
                  />
                  <Label
                    htmlFor="passportPhoto"
                    className=" flex justify-center cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Choose File
                  </Label>
                  <p className="mt-2 text-sm text-gray-500">
                    {value ? value.name : "No file chosen"}
                  </p>
                  {value && (
                    <div className="mt-4 relative w-full max-w-md">
                      <img
                        src={URL.createObjectURL(value)}
                        alt="Passport Photo Preview"
                        className="w-full h-auto object-cover rounded-md"
                      />
                    </div>
                  )}
                </div>
              )}
            />
            {errors.passportPhoto && (
              <p className="text-sm text-red-500">{errors.passportPhoto.message}</p>
            )}
          </div>
          
          {renderFileInput("hrmsScreenshot", "Upload HRMS Screenshot")}
          {renderFileInput(
            "chalakDalScreenshot",
            "Upload ChalakDal Screenshot"
          )}
        </div>
      </CardContent>
    </>
  );
}

export default FormStep2;
