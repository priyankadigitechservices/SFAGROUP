import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { upload } from "@/services/api/api";
export const useSfaFormUpload = () => {
  const navigate = useNavigate();

  const uploadMutation = useMutation({
    mutationFn: upload,
    onSuccess: (data) => {
      console.log("success", data);
      toast.success("Application submitted successfully!");
      navigate("/sfa/success/page", { state: { submitted: true } });
    },
    onError: (error) => {
      console.log(error);
      if (!error.response) {
        console.log(error.response);
        toast.error("Server is unreachable. Please try again later.");
      }
      if (error.request.status === 401) {
        toast.error(
          error.request.statusText || "Application submission failed"
        );
      }
    },
  });
  return { uploadMutation };
};
