import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function DeclarationSection({ checked, onChange, error }) {
  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Declaration</h3>
      
      <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <Checkbox
          id="declaration"
          checked={checked}
          onCheckedChange={onChange}
          className="mt-1"
        />
        <div className="flex-1">
          <Label
            htmlFor="declaration"
            className="text-sm font-medium leading-relaxed cursor-pointer"
          >
            I declare that the information provided is true and accurate to the
            best of my knowledge. I understand that any false information may
            result in rejection of my request or disciplinary action.
          </Label>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}
