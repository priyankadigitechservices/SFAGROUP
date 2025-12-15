import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";
import InfoField from "./InfoField";

export default function PersonalInfo({ formData }) {
  return (
    <Card className="mb-6 shadow-lg animate-in slide-in-from-right duration-500 delay-200">
      <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50">
        <CardTitle className="flex items-center gap-2 text-xl">
          <User className="h-5 w-5 text-green-600" />
          Personal Information
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <InfoField label="Father's Name" value={formData.fatherName} />
          <InfoField label="PF Number" value={formData.pfNumber} />
          <InfoField label="HRMS ID" value={formData.hrmsId} />
          <InfoField label="CMS ID" value={formData.cmsId} />
          <InfoField label="Blood Group" value={formData.bloodGroup} />
          <InfoField label="Working Status" value={formData.workingStatus} badge />
          <InfoField
            label="Passport Photo"
            value={formData.passportPhoto}
            isLink={formData.passportPhoto !== "no-pic-available"}
          />
          <InfoField
            label="HRMS Screenshot"
            value={formData.hrmsScreenshot}
            isLink={formData.hrmsScreenshot !== "no-hrms-screenshot"}
          />
          <InfoField
            label="ChalakDal Screenshot"
            value={formData.chalakDalScreenshot}
            isLink={formData.chalakDalScreenshot !== "no-chalakdal-screenshot"}
          />
        </div>
      </CardContent>
    </Card>
  );
}
