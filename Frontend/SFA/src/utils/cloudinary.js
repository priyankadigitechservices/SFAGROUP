import axiosInstance from "@/services/api/api";

/**
 * Global utility to upload files via the backend to Cloudinary
 * Returns the secure_url upon success
 */
export const uploadToCloudinary = async (file) => {
  if (!file) return null;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await axiosInstance.post("/public/upload-resource", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (response.data.success) {
      return response.data.url;
    } else {
       throw new Error(response.data.message || "Upload failed");
    }
  } catch (error) {
    console.error("Cloudinary Upload Utility Error:", error);
    throw error;
  }
};
