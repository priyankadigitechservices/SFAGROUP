import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { upload } from "@/services/api/api";
import { useUser } from "./getUser";

export const useSfaFormUpload = () => {
  const navigate = useNavigate();
  const { userProfileMutation } = useUser();

  const uploadMutation = useMutation({
    mutationFn: upload,
    onSuccess: (data) => {
      console.log("✅ SFA form submitted", data);
      toast.success("Application submitted successfully!");

      // ⏳ Refresh profile, THEN navigate
      userProfileMutation.mutate(undefined, {
        onSuccess: () => {
          console.log("✅ User profile updated after submission");
          navigate("/dashboard/sfa/success/page");
        },
        onError: (error) => {
          console.warn("⚠️ Failed to refresh user profile", error);
          toast.warn("Profile not updated. Please refresh manually.");
          navigate("/dashboard/sfa/success/page"); // fallback
        },
      });
    },
    onError: (error) => {
      console.error("❌ Upload error", error);
      if (!error.response) {
        toast.error("Server is unreachable. Please try again later.");
      } else if (error.request?.status === 401) {
        toast.error(
          error.request.statusText || "Application submission failed"
        );
      } else {
        toast.error("Application submission failed.");
      }
    },
  });

  return { uploadMutation };
};
