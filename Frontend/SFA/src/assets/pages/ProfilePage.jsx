import { useState } from "react"
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building,
  Briefcase,
  Shield,
  Clock,
  Users,
  FileText,
  Camera,
  Download,
  Edit,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { format } from "date-fns"
import { useSelector } from "react-redux"

// Mock data - replace with actual API call
const mockUserData = {
  // User Information
  id: "user_123",
  avatar: null, // Will use placeholder
  name: "John Doe",
  email: "john.doe@railway.gov.in",
  dateOfBirth: "1985-06-15",
  phone: "+91 9876543210",
  role: "Member",
  division: "Western Railway",
  railwayZone: "Mumbai Division",
  lobby: "Mumbai Central Lobby",
  designation: "Station Master",
  createdAt: "2023-01-15T10:30:00Z",
  updatedAt: "2024-01-10T14:20:00Z",

  // SFA Account Details
  sfaDetails: {
    fatherName: "Robert Doe",
    pfNumber: "WR123456789",
    hrmsId: "HRMS001234",
    cmsId: "CMS567890",
    bloodGroup: "O+",
    passportPhoto: null, // Will use placeholder
    hrmsScreenshot: null, // Will use placeholder
    chalakDalScreenshot: null, // Will use placeholder
    nominees: [
      {
        id: "nom_1",
        name: "Jane Doe",
        relation: "Spouse",
        dateOfBirth: "1988-03-20",
        sharePercentage: 60,
      },
      {
        id: "nom_2",
        name: "Michael Doe",
        relation: "Son",
        dateOfBirth: "2010-08-12",
        sharePercentage: 40,
      },
    ],
  },
}

export function ProfileContent() {
    const { user } = useSelector((state) => state.user);
  const [userData] = useState(mockUserData)

  const userInitials = userData.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()

  const formatDate = (dateString) => {
    return format(new Date(dateString), "MMM dd, yyyy")
  }

  const formatDateTime = (dateString) => {
    return format(new Date(dateString), "MMM dd, yyyy 'at' hh:mm a")
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.Avatar || ""} alt={user && user.name} />
              <AvatarFallback className="text-2xl font-bold bg-blue-100 text-blue-700">{userInitials}</AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <h2 className="text-2xl font-bold">{user && user.name}</h2>
                <Badge variant="secondary" className="w-fit">
                  {user && user.role}
                </Badge>
              </div>
              <p className="text-gray-600 flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {user && user.email}
              </p>
              <p className="text-gray-600 flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {user && user.phone}
              </p>
            </div>

            <Button variant="outline" className="gap-2 bg-transparent">
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* User Information Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Full Name</label>
                <p className="font-medium">{user.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Date of Birth</label>
                <p className="font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {formatDate(user.dob)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Phone</label>
                <p className="font-medium">{user.phone}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Work Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-green-600" />
              Work Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Designation</label>
                <p className="font-medium">{user.designation}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Division</label>
                <p className="font-medium flex items-center gap-2">
                  <Building className="h-4 w-4 text-gray-400" />
                  {user.division}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Railway Zone</label>
                <p className="font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  {user.railway_zone}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Lobby</label>
                <p className="font-medium">{user.lobby}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-600" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Role</label>
                <Badge variant="outline" className="mt-1">
                  {user.role}
                </Badge>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Member Since</label>
                <p className="font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  {Date(user.createdAt)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-sm text-gray-600">{Date(user.updatedAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SFA Account Details */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6 text-blue-600" />
          <h3 className="text-xl font-semibold">SFA Account Details</h3>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* SFA Personal Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">SFA Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Father's Name</label>
                  <p className="font-medium">{user.sfaDetails.formData.fatherName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Blood Group</label>
                  <Badge variant="outline" className="mt-1 bg-red-50 text-red-700 border-red-200">
                    {user.sfaDetails.formData.bloodGroup}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Official IDs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Official IDs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">PF Number</label>
                  <p className="font-medium font-mono text-sm bg-gray-50 p-2 rounded">{user.sfaDetails.formData.pfNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">HRMS ID</label>
                  <p className="font-medium font-mono text-sm bg-gray-50 p-2 rounded">{user.sfaDetails.formData.hrmsId}</p>
                </div>
                <div> 
                  <label className="text-sm font-medium text-gray-500">CMS ID</label>
                  <p className="font-medium font-mono text-sm bg-gray-50 p-2 rounded">{user.sfaDetails.formData.cmsId}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          {/* <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500 mb-2 block">Passport Photo</label>
                  <div className="flex items-center justify-center w-24 h-24 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
                    {user.sfaDetails.formData.passportPhoto ? (
                      <img
                        src={user.sfaDetails.formData.passportPhoto || "/placeholder.svg"}
                        alt="Passport Photo"
                        width={96}
                        height={96}
                        className="rounded-lg object-cover"
                      />
                    ) : (
                      <User className="h-8 w-8 text-gray-400" />
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">HRMS Screenshot</span>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="h-16 bg-gray-50 rounded border flex items-center justify-center">
                    <FileText className="h-6 w-6 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">ChalakDal Screenshot</span>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="h-16 bg-gray-50 rounded border flex items-center justify-center">
                    <FileText className="h-6 w-6 text-gray-400" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card> */}
        </div>

        {/* Nominees */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-orange-600" />
              Nominees ({user.sfaDetails.formData.nominees.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {user.sfaDetails.formData.nominees.map((nominee, index) => (
                <div key={nominee.id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-blue-700">{index + 1}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">{nominee.name}</h4>
                        <p className="text-sm text-gray-600">{nominee.relation}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {nominee.percentage}% Share
                    </Badge>
                  </div>

                  <Separator className="my-3" />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <label className="text-gray-500">Name</label>
                      <p className="font-medium">{nominee.name}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Relation</label>
                      <p className="font-medium">{nominee.relation}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Date of Birth</label>
                      <p className="font-medium">{nominee.dob && formatDate(nominee.dob)}</p>
                    </div>
                  </div>
                </div>
              ))}

              {user.sfaDetails.formData.nominees.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No nominees added yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
