import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { upload } from "@/services/api/api";
import  useUser  from "./getUser";

const useSfaFormUpload = () => {
  const navigate = useNavigate();
  const { refetch: refetchUser } = useUser(); // ✅ use refetch

  const uploadMutation = useMutation({
    mutationFn: upload,
    onSuccess: async () => {
      toast.success("Application submitted successfully!");

      try {
        await refetchUser(); // ✅ refresh user profile after upload
        navigate("/dashboard/sfa/success/page");
      } catch (error) {
        console.warn("⚠️ Failed to refresh user profile", error);
        toast.warn("Profile not updated. Please refresh manually.");
        navigate("/dashboard/sfa/success/page"); // fallback
      }
    },
    onError: (error) => {
      console.error("❌ Upload error", error);
      if (!error.response) {
        toast.error("Server is unreachable. Please try again later.");
      } else if (error.request?.status === 401) {
        toast.error(error.request.statusText || "Unauthorized request");
      } else {
        toast.error("Application submission failed.");
      }
    },
  });

  return { uploadMutation };
};

export default useSfaFormUpload;