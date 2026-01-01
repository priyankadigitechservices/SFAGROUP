import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  FileHeart, 
  UserX, 
  Skull, 
  AlertTriangle, 
  Ban 
} from "lucide-react";

const CASE_TYPES = [
  {
    value: "sick",
    label: "Sick Case",
    labelHi: "बीमारी का मामला",
    description: "Long Railway Sick Leave",
    descriptionHi: "लंबी रेलवे बीमारी अवकाश",
    icon: FileHeart,
    color: "text-blue-600"
  },
  {
    value: "removal",
    label: "Removal Case",
    labelHi: "पदच्युत मामला",
    description: "Removed from Service",
    descriptionHi: "सेवा से हटाया गया",
    icon: UserX,
    color: "text-orange-600"
  },
  {
    value: "death",
    label: "Death Case",
    labelHi: "मृत्यु मामला",
    description: "Deceased Employee Family",
    descriptionHi: "मृतक कर्मचारी परिवार",
    icon: Skull,
    color: "text-gray-700"
  },
  {
    value: "spad",
    label: "SPAD Case",
    labelHi: "एसपीएडी मामला",
    description: "Signal Passed At Danger",
    descriptionHi: "खतरे में पारित सिग्नल",
    icon: AlertTriangle,
    color: "text-yellow-600"
  },
  {
    value: "dismissed",
    label: "Dismissed Case",
    labelHi: "बर्खास्त मामला",
    description: "Dismissed from Service",
    descriptionHi: "सेवा से बर्खास्त",
    icon: Ban,
    color: "text-red-600"
  }
];

export default function CaseTypeSelector({ value, onChange, error }) {
  return (
    <Card className="p-6 bg-white">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Select Case Type
            <span className="ml-2 text-gray-500 font-normal">
              (मामले का प्रकार चुनें)
            </span>
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Choose the category that best describes your situation
          </p>
        </div>

        <RadioGroup value={value} onValueChange={onChange}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CASE_TYPES.map((caseType) => {
              const Icon = caseType.icon;
              const isSelected = value === caseType.value;
              
              return (
                <label
                  key={caseType.value}
                  htmlFor={caseType.value}
                  className={`
                    relative rounded-lg border-2 p-4 cursor-pointer transition-all
                    ${isSelected 
                      ? "border-blue-500 bg-blue-50 shadow-md" 
                      : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                    }
                  `}
                >
                  <div className="flex items-start space-x-3">
                    <RadioGroupItem
                      value={caseType.value}
                      id={caseType.value}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={`h-5 w-5 ${caseType.color}`} />
                        <span className="font-semibold text-gray-900 cursor-pointer">
                          {caseType.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        {caseType.labelHi}
                      </p>
                      <p className="text-xs text-gray-500">
                        {caseType.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        {caseType.descriptionHi}
                      </p>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </RadioGroup>

        {error && (
          <p className="text-sm text-red-600 mt-2">{error}</p>
        )}
      </div>
    </Card>
  );
}
