import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";
import InfoField from "./InfoField";
import DocumentViewerModal from "@/components/DocumentViewerModal";

export default function PersonalInfo({ formData }) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [startIndex, setStartIndex] = useState(0);

  // Group all available documents for navigation
  const documents = [
    { 
        label: "HRMS Screenshot", 
        url: formData.hrmsScreenshot,
        isPDF: formData.hrmsScreenshot?.toLowerCase().endsWith('.pdf') 
    },
    { 
        label: "ChalakDal Screenshot", 
        url: formData.chalakDalScreenshot,
        isPDF: formData.chalakDalScreenshot?.toLowerCase().endsWith('.pdf')
    },
  ].filter(doc => doc.url && !["no-hrms-screenshot", "no-chalakdal-screenshot"].includes(doc.url));

  const handleOpenViewer = (url) => {
    const idx = documents.findIndex(d => d.url === url);
    setStartIndex(idx !== -1 ? idx : 0);
    setViewerOpen(true);
  };

  return (
    <>
      <Card className="mb-6 shadow-lg animate-in slide-in-from-right duration-500 delay-200">
        <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50">
          <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight uppercase">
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
              label="HRMS Screenshot"
              value={formData.hrmsScreenshot}
              isLink={formData.hrmsScreenshot !== "no-hrms-screenshot"}
              onClick={handleOpenViewer}
            />
            <InfoField
              label="ChalakDal Screenshot"
              value={formData.chalakDalScreenshot}
              isLink={formData.chalakDalScreenshot !== "no-chalakdal-screenshot"}
              onClick={handleOpenViewer}
            />
          </div>
        </CardContent>
      </Card>

      <DocumentViewerModal
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        documents={documents}
        initialIndex={startIndex}
      />
    </>
  );
}
