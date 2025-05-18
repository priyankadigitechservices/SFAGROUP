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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Upload } from "lucide-react";

export default function AddMemberPage() {
  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add New Member</CardTitle>
            <CardDescription>
              Create a new member account in your lobby
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="manual" className="space-y-4">
              <TabsList>
                <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                <TabsTrigger value="import">Import from HRMS</TabsTrigger>
              </TabsList>
              <TabsContent value="manual" className="space-y-4">
                <form className="space-y-6">
                  {/* Personal Information */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">
                          First Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="firstName"
                          placeholder="Enter first name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">
                          Last Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="lastName"
                          placeholder="Enter last name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">
                          Email Address <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter email address"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">
                          Phone Number <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="phone"
                          placeholder="Enter phone number"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dateOfBirth">
                          Date of Birth <span className="text-red-500">*</span>
                        </Label>
                        <Input id="dateOfBirth" type="date" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bloodGroup">Blood Group</Label>
                        <Select>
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
                    </div>
                  </div>

                  {/* Employment Information */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">
                      Employment Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="employeeId">
                          Employee ID <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="employeeId"
                          placeholder="Enter employee ID"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="designation">
                          Designation <span className="text-red-500">*</span>
                        </Label>
                        <Select>
                          <SelectTrigger id="designation">
                            <SelectValue placeholder="Select designation" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="driver">Train Driver</SelectItem>
                            <SelectItem value="master">
                              Station Master
                            </SelectItem>
                            <SelectItem value="guard">Train Guard</SelectItem>
                            <SelectItem value="collector">
                              Ticket Collector
                            </SelectItem>
                            <SelectItem value="maintainer">
                              Signal Maintainer
                            </SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="joinDate">
                          Join Date <span className="text-red-500">*</span>
                        </Label>
                        <Input id="joinDate" type="date" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pfNumber">
                          PF Number <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="pfNumber"
                          placeholder="Enter PF number"
                          required
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea
                          id="address"
                          placeholder="Enter address"
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Document Upload */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">
                      Document Upload
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="passportPhoto">
                          Passport Size Photo{" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                          <Upload className="h-8 w-8 text-gray-400 mb-2" />
                          <Input
                            id="passportPhoto"
                            type="file"
                            className="hidden"
                          />
                          <Label
                            htmlFor="passportPhoto"
                            className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                          >
                            Choose File
                          </Label>
                          <p className="mt-2 text-sm text-gray-500">
                            No file chosen
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="idProof">
                          ID Proof <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                          <Upload className="h-8 w-8 text-gray-400 mb-2" />
                          <Input id="idProof" type="file" className="hidden" />
                          <Label
                            htmlFor="idProof"
                            className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                          >
                            Choose File
                          </Label>
                          <p className="mt-2 text-sm text-gray-500">
                            No file chosen
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hrmsScreenshot">
                          HRMS Screenshot{" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                          <Upload className="h-8 w-8 text-gray-400 mb-2" />
                          <Input
                            id="hrmsScreenshot"
                            type="file"
                            className="hidden"
                          />
                          <Label
                            htmlFor="hrmsScreenshot"
                            className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                          >
                            Choose File
                          </Label>
                          <p className="mt-2 text-sm text-gray-500">
                            No file chosen
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="otherDocuments">Other Documents</Label>
                        <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                          <Upload className="h-8 w-8 text-gray-400 mb-2" />
                          <Input
                            id="otherDocuments"
                            type="file"
                            multiple
                            className="hidden"
                          />
                          <Label
                            htmlFor="otherDocuments"
                            className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                          >
                            Choose Files
                          </Label>
                          <p className="mt-2 text-sm text-gray-500">
                            No files chosen
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">
                      Additional Information
                    </h3>
                    <div className="space-y-2">
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea
                        id="notes"
                        placeholder="Enter any additional notes"
                        rows={4}
                      />
                    </div>
                  </div>
                </form>
              </TabsContent>
              <TabsContent value="import" className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="hrmsId">
                      HRMS ID <span className="text-red-500">*</span>
                    </Label>
                    <Input id="hrmsId" placeholder="Enter HRMS ID" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="verificationCode">
                      Verification Code <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="verificationCode"
                      placeholder="Enter verification code"
                      required
                    />
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    Import from HRMS
                  </Button>
                  <div className="text-sm text-gray-500 mt-2">
                    <p>
                      This will import the employee details directly from the
                      HRMS system. The employee will need to provide their
                      verification code.
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline">Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Create Member
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
