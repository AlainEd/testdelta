import { IDashboardCoach } from "@/interfaces/dashboard";
import axiosInstance from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";


export const useGetDashboardCoach = () => {
    const { data: session } = useSession();
    const userId = session?.user?.id;

    return useQuery({
        queryKey: ['dashboard-coach', userId],
        queryFn: async () => {
            const response = await axiosInstance.get<IDashboardCoach>(`/coaches/${userId}/dashboard/`);
            return response.data;
        },
        enabled: !!userId,
    });
};