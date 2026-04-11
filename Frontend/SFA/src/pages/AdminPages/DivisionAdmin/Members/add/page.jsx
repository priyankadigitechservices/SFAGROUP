import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Loader2, CheckCircle2 } from "lucide-react";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";

export default function AddMemberPage() {
  const [loading, setLoading] = useState(false);
  const [lobbies, setLobbies] = useState([]);
  const [successData, setSuccessData] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    pfNumber: "",
    hrmsId: "",
    cmsId: "",
    dateOfBirth: "",
    phone: "",
    whatsappNumber: "",
    email: "",
    designation: "",
    bloodGroup: "",
    currentStatus: "",
    notes: "",
    hqId: "", // Selected Lobby
  });

  const [nominees, setNominees] = useState([
    { name: "", relation: "", percentage: "" },
  ]);

  const [files, setFiles] = useState({
    hrmsScreenshot: null,
    chalakDalScreenshot: null,
  });

  useEffect(() => {
    fetchLobbies();
  }, []);

  const fetchLobbies = async () => {
    try {
      const response = await axiosInstance.get("/api/division-admin/hqs");
      setLobbies(response.data.hqs || []);
    } catch (error) {
      console.error("Error fetching lobbies:", error);
      toast.error("Failed to load lobbies");
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSelectChange = (id, value) => {
    setFormData({ ...formData, [id]: value });
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.id]: e.target.files[0] });
  };

  const handleNomineeChange = (index, field, value) => {
    const updatedNominees = [...nominees];
    updatedNominees[index][field] = value;
    setNominees(updatedNominees);
  };

  const addNominee = () => {
    setNominees([...nominees, { name: "", relation: "", percentage: "" }]);
  };

  const calculateTotalShare = () => {
    return nominees.reduce((sum, n) => sum + (Number(n.percentage) || 0), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.hqId) {
      toast.error("Please select a Lobby (HQ)");
      return;
    }

    const totalShare = calculateTotalShare();
    if (totalShare !== 100) {
      toast.error("Total nominee share must be exactly 100%");
      return;
    }

    if (!files.hrmsScreenshot || !files.chalakDalScreenshot) {
      toast.error("Both HRMS and ChalakDal screenshots are required");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key]) data.append(key, formData[key]);
      });
      data.append("nominees", JSON.stringify(nominees));
      data.append("hrmsScreenshot", files.hrmsScreenshot);
      data.append("chalakDalScreenshot", files.chalakDalScreenshot);

      const response = await axiosInstance.post("/api/division-admin/manual-member", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        setSuccessData(response.data);
        toast.success("Member added successfully!");
      }
    } catch (error) {
      console.error("Error adding member:", error);
      toast.error(error.response?.data?.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
    return (
      <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <Card className="max-w-md w-full border-green-200 bg-green-50/30">
          <CardHeader className="text-center">
            <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-4">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle className="text-green-800 text-2xl">Member Added Successfully!</CardTitle>
            <CardDescription className="text-green-700">
              The account has been created and is now pending verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-white border border-green-100 rounded-lg shadow-sm">
              <p className="text-sm font-medium text-gray-500 mb-1">Generated Credentials</p>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm">Username:</span>
                <code className="bg-gray-100 px-2 py-1 rounded font-bold">{successData.credentials.username}</code>
              </div>
              <div className="flex justify-between items-center text-red-600 font-medium">
                <span className="text-sm">Default Password:</span>
                <code className="bg-red-50 px-2 py-1 rounded font-bold border border-red-100">
                  {successData.credentials.password}
                </code>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={() => window.location.reload()}>
              Add Another Member
            </Button>
          </CardFooter>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add New Member</CardTitle>
            <CardDescription>
              Create a new member account in your division
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Target Location */}
              <div className="p-4 border rounded-md bg-blue-50/50 space-y-4">
                <h3 className="text-md font-medium text-blue-800">Target Location</h3>
                <div className="space-y-2">
                  <Label htmlFor="hqId">
                    Select Lobby (HQ) <span className="text-red-500">*</span>
                  </Label>
                  <Select onValueChange={(val) => handleSelectChange("hqId", val)}>
                    <SelectTrigger id="hqId" className="bg-white">
                      <SelectValue placeholder="Choose a lobby" />
                    </SelectTrigger>
                    <SelectContent>
                      {lobbies.map((hq) => (
                        <SelectItem key={hq._id} value={hq._id}>
                          {hq.name} ({hq.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Member Details */}
              <div>
                <h3 className="text-lg font-medium mb-4">
                  Member Details (Application Form Data)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Full Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fatherName">
                      Father's Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="fatherName"
                      value={formData.fatherName}
                      onChange={handleInputChange}
                      placeholder="Enter father's name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pfNumber">
                      PF Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="pfNumber"
                      value={formData.pfNumber}
                      onChange={handleInputChange}
                      placeholder="Enter PF number"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hrmsId">
                      HRMS ID <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="hrmsId"
                      value={formData.hrmsId}
                      onChange={handleInputChange}
                      placeholder="Enter HRMS ID"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cmsId">
                      CMS ID <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="cmsId"
                      value={formData.cmsId}
                      onChange={handleInputChange}
                      placeholder="Enter CMS ID"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">
                      Date of Birth <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      Contact Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter contact number"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsappNumber">WhatsApp Number</Label>
                    <Input
                      id="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleInputChange}
                      placeholder="Enter WhatsApp number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="designation">
                      Designation <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(val) => handleSelectChange("designation", val)}>
                      <SelectTrigger id="designation">
                        <SelectValue placeholder="Select designation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="driver">Train Driver</SelectItem>
                        <SelectItem value="master">Station Master</SelectItem>
                        <SelectItem value="guard">Train Guard</SelectItem>
                        <SelectItem value="collector">Ticket Collector</SelectItem>
                        <SelectItem value="maintainer">Signal Maintainer</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bloodGroup">
                      Blood Group <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(val) => handleSelectChange("bloodGroup", val)}>
                      <SelectTrigger id="bloodGroup">
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currentStatus">
                      Current Status <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(val) => handleSelectChange("currentStatus", val)}>
                      <SelectTrigger id="currentStatus">
                        <SelectValue placeholder="Select current status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Working">Working</SelectItem>
                        <SelectItem value="Absent">Absent</SelectItem>
                        <SelectItem value="Private Sick">Private Sick</SelectItem>
                        <SelectItem value="Railway Sick">Railway Sick</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Nominee Details */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Nominee Details</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={addNominee}
                  >
                    + Add Nominee
                  </Button>
                </div>
                <div className="space-y-4">
                  {nominees.map((nominee, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-md bg-gray-50/50"
                    >
                      <div className="space-y-2">
                        <Label htmlFor={`nomineeName${index}`}>
                          Nominee Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`nomineeName${index}`}
                          value={nominee.name}
                          onChange={(e) => handleNomineeChange(index, "name", e.target.value)}
                          placeholder="Enter name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`nomineeRelation${index}`}>
                          Relation <span className="text-red-500">*</span>
                        </Label>
                        <Select onValueChange={(val) => handleNomineeChange(index, "relation", val)}>
                          <SelectTrigger id={`nomineeRelation${index}`}>
                            <SelectValue placeholder="Select relation" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Father">Father</SelectItem>
                            <SelectItem value="Mother">Mother</SelectItem>
                            <SelectItem value="Spouse">Spouse</SelectItem>
                            <SelectItem value="Brother">Brother</SelectItem>
                            <SelectItem value="Sister">Sister</SelectItem>
                            <SelectItem value="Son">Son</SelectItem>
                            <SelectItem value="Daughter">Daughter</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`nomineePercentage${index}`}>
                          % Share <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`nomineePercentage${index}`}
                          type="number"
                          value={nominee.percentage}
                          onChange={(e) => handleNomineeChange(index, "percentage", e.target.value)}
                          placeholder="e.g. 100"
                          required
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-right">
                  <p className={`text-sm font-medium ${calculateTotalShare() === 100 ? "text-green-600" : "text-red-500"}`}>
                    Total Share: {calculateTotalShare()}% (Must be 100%)
                  </p>
                </div>
              </div>

              {/* Document Upload */}
              <div>
                <h3 className="text-lg font-medium mb-4">Document Upload</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hrmsScreenshot">
                      HRMS Screenshot <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <Input
                        id="hrmsScreenshot"
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      <Label
                        htmlFor="hrmsScreenshot"
                        className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Choose File
                      </Label>
                      <p className="mt-2 text-sm text-gray-500 truncate max-w-full px-2">
                        {files.hrmsScreenshot ? files.hrmsScreenshot.name : "No file chosen"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="chalakDalScreenshot">
                      ChalakDal Screenshot <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <Input
                        id="chalakDalScreenshot"
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      <Label
                        htmlFor="chalakDalScreenshot"
                        className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Choose File
                      </Label>
                      <p className="mt-2 text-sm text-gray-500 truncate max-w-full px-2">
                        {files.chalakDalScreenshot ? files.chalakDalScreenshot.name : "No file chosen"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Enter any additional notes"
                  rows={4}
                />
              </div>

              <div className="flex justify-between gap-4 pt-4 border-t">
                <Button type="button" variant="outline" className="w-full">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Member"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
