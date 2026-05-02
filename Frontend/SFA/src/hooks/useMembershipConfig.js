import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";

export const useMembershipConfig = (divisionId, zoneId, type = "membership_rules") => {
    return useQuery({
        queryKey: ["membershipConfig", divisionId, zoneId, type],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (divisionId) params.append("divisionId", divisionId);
            if (zoneId) params.append("zoneId", zoneId);
            if (type) params.append("type", type);
            
            const response = await axiosInstance.get(`/public/membership-config?${params.toString()}`);
            return response.data;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes cache
        retry: 1
    });
};
