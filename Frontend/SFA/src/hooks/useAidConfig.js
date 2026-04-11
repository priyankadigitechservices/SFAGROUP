import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";

export const useAidConfig = () => {
    return useQuery({
        queryKey: ["aidConfig"],
        queryFn: async () => {
            const response = await axiosInstance.get("/public/aid-config");
            return response.data;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes cache
    });
};
