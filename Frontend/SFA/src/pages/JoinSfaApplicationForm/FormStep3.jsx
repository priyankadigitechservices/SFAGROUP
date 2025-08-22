import { useFormContext, useFieldArray } from "react-hook-form";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { X } from "lucide-react";

const RELATIONS = ["Father", "Mother", "Spouse", "Brother", "Sister"];

function FormStep3() {
  const {
    control,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "nominees",
  });

  const nominees = watch("nominees") || [];

  const totalShare = nominees.reduce(
    (sum, nominee) => sum + Number(nominee?.sharePercentage || 0),
    0
  );

  return (
    <>
      <CardHeader>
        <CardTitle>Step 3: Nominee Details & Final Review</CardTitle>
        <CardDescription>
          Add your nominees and review your application
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium">Nominee Details</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({ name: "", relation: "", sharePercentage: "" })
            }
          >
            + Add Nominee
          </Button>
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="border rounded-md p-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium">Nominee {index + 1}</h4>
              {fields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`nominees.${index}.name`}>
                  Nominee Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  {...register(`nominees.${index}.name`, {
                    required: "Name is required",
                  })}
                  id={`nominees.${index}.name`}
                  placeholder="Enter nominee name"
                />
                {errors?.nominees?.[index]?.name && (
                  <p className="text-sm text-red-500">
                    {errors.nominees[index].name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor={`nominees.${index}.relation`}>
                  Relation <span className="text-red-500">*</span>
                </Label>
                <Select
                  onValueChange={(value) =>
                    setValue(`nominees.${index}.relation`, value)
                  }
                  value={nominees[index]?.relation || ""}
                >
                  <SelectTrigger id={`nominees.${index}.relation`}>
                    <SelectValue placeholder="Select relation" />
                  </SelectTrigger>
                  <SelectContent>
                    {RELATIONS.map((relation) => (
                      <SelectItem key={relation} value={relation}>
                        {relation}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors?.nominees?.[index]?.relation && (
                  <p className="text-sm text-red-500">
                    {errors.nominees[index].relation.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor={`nominees.${index}.sharePercentage`}>
                  % Share <span className="text-red-500">*</span>
                </Label>
                <Input
                  {...register(`nominees.${index}.sharePercentage`, {
                    required: "Share is required",
                    min: { value: 1, message: "Minimum 1%" },
                    max: { value: 100, message: "Maximum 100%" },
                  })}
                  id={`nominees.${index}.sharePercentage`}
                  placeholder="Enter share percentage"
                  type="number"
                />
                {errors?.nominees?.[index]?.sharePercentage && (
                  <p className="text-sm text-red-500">
                    {errors.nominees[index].sharePercentage.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}

        <div className="flex justify-end">
          <p
            className={`text-sm font-medium ${
              totalShare !== 100 ? "text-red-500" : "text-green-600"
            }`}
          >
            Total Share: {totalShare}%{" "}
            {totalShare !== 100 && "(Must equal 100%)"}
          </p>
        </div>
      </CardContent>
    </>
  );
}

export default FormStep3;
