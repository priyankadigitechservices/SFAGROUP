import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";

export const useMembershipConfig = () => {
    return useQuery({
        queryKey: ["membershipConfig"],
        queryFn: async () => {
            const response = await axiosInstance.get("/public/membership-config");
            return response.data;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes cache
        retry: 1
    });
};
