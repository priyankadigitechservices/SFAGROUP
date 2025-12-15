import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import axiosInstance from "@/services/api/api";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { MdDelete } from "react-icons/md";

export default function MyApplication() {
  const [forms, setForms] = useState([]);
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [withdrawalNote, setWithdrawalNote] = useState("");
  const [openDialogId, setOpenDialogId] = useState(null);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const response = await axiosInstance.get("/all-forms");
        setForms(response.data.forms || []);
      } catch (err) {
        toast.error("Error fetching forms");
      }
    };
    fetchForms();
  }, []);

  const handleWithdraw = async (formId) => {
    setWithdrawingId(formId);
    try {
      await axiosInstance.delete(`/withdraw-application/${formId}`, {
        data: { withdrawalNote: withdrawalNote.trim() || undefined }
      });
      toast.success("Application withdrawn successfully");
      // Remove the withdrawn application from the list
      setForms(forms.filter((form) => form.formId !== formId));
      setWithdrawalNote("");
      setOpenDialogId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to withdraw application");
    } finally {
      setWithdrawingId(null);
    }
  };

  const canWithdraw = (status) => {
    // Only allow withdrawal for pending applications
    return status === "pending";
  };

  const handleDisabledWithdrawClick = (status) => {
    if (status === "approved") {
      toast.warning("Cannot withdraw an approved application");
    } else if (status === "rejected") {
      toast.warning("Cannot withdraw a rejected application");
    } else if (status === "withdrawn") {
      toast.info("This application has already been withdrawn");
    } else {
      toast.warning("Cannot withdraw this application");
    }
  };

  const handleDialogClose = (isOpen, formId) => {
    if (!isOpen) {
      setWithdrawalNote("");
      setOpenDialogId(null);
    } else {
      setOpenDialogId(formId);
    }
  };

  return (
    <>
      <h1 className="text-2xl text-center font-bold text-gray-700 mb-4">
        Submitted Forms
      </h1>

      <Table className={""}>
        <TableCaption>All Submitted Applications</TableCaption>
        <TableHeader className="bg-black">
          <TableRow>
            <TableHead className="text-white text-xl">
              Application Number
            </TableHead>
            <TableHead className="text-white text-xl">
              Application Name
            </TableHead>
            <TableHead className="text-white text-xl">Created At</TableHead>
            <TableHead className="text-white text-xl">Stage</TableHead>
            <TableHead className="text-white text-xl">Status</TableHead>
            <TableHead className="text-white text-xl text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {forms.map((form, index) => (
            <TableRow key={index}>
              <TableCell>
                <Link
                  to={`/member/form-details/${form.formId}`}
                  // target="_blank"
                  className="text-blue-600 hover:underline"
                  rel="noopener noreferrer"
                >
                  {form.formId}
                </Link>
              </TableCell>
              <TableCell>{form.formName ? form.formName : "unknown"}</TableCell>
              <TableCell>
                {new Date(form.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                {form.currentStage ? form.currentStage : "-"}
              </TableCell>
              <TableCell
                className={
                  form.formStatus === "rejected"
                    ? "text-red-600"
                    : form.formStatus === "pending"
                    ? "text-yellow-600"
                    : form.formStatus === "approved"
                    ? "text-green-600"
                    : ""
                }
              >
                {form.formStatus}
              </TableCell>
              <TableCell className="text-center">
                {canWithdraw(form.formStatus) ? (
                  <AlertDialog 
                    open={openDialogId === form.formId}
                    onOpenChange={(isOpen) => handleDialogClose(isOpen, form.formId)}
                  >
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={withdrawingId === form.formId}
                        className="flex items-center justify-center gap-2 cursor-pointer hover:bg-red-700 transition-colors duration-200 mx-auto"
                      >
                        <MdDelete className="text-lg" />
                        {withdrawingId === form.formId ? "Withdrawing..." : "Withdraw"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Withdraw Application</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to withdraw application <strong>{form.formId}</strong>? 
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      
                      <div className="space-y-2 py-4">
                        <Label htmlFor="withdrawal-note" className="text-sm font-medium">
                          Reason for withdrawal (Optional)
                        </Label>
                        <Textarea
                          id="withdrawal-note"
                          placeholder="Please provide a reason for withdrawing this application..."
                          value={withdrawalNote}
                          onChange={(e) => setWithdrawalNote(e.target.value)}
                          className="min-h-[100px] resize-none"
                          maxLength={500}
                        />
                        <p className="text-xs text-gray-500 text-right">
                          {withdrawalNote.length}/500 characters
                        </p>
                      </div>

                      <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer hover:bg-gray-100 transition-colors duration-200">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleWithdraw(form.formId)}
                          className="bg-red-600 hover:bg-red-700 cursor-pointer transition-colors duration-200"
                        >
                          Withdraw Application
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled
                    onClick={() => handleDisabledWithdrawClick(form.formStatus)}
                    className="flex items-center justify-center gap-2 mx-auto opacity-50 cursor-not-allowed"
                  >
                    <MdDelete className="text-lg" />
                    Withdraw
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={5}>Total Applications</TableCell>
            <TableCell className="font-bold text-center">{forms.length}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </>
  );
}
