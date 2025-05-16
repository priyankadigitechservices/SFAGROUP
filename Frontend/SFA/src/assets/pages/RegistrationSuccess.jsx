import { Link } from "react-router-dom"
import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function RegistrationSuccess() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl text-center">Registration Successful!</CardTitle>
          <CardDescription className="text-center">Your account has been created successfully</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p className="mb-4">
            Thank you for registering with the Railway Special Financial Assistance Group. Your account has been created
            and is now ready to use.
          </p>
          <p className="text-sm text-gray-500">A confirmation email has been sent to your registered email address.</p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Link to='/'>
            <Button className="bg-blue-600 hover:bg-blue-700">Proceed to Login</Button>
          </Link>
        </CardFooter>
      </Card>
    </main>
  )
}
