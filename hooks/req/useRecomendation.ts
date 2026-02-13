import { ICoach } from "@/interfaces/coach";
import { IRecommendation } from "@/interfaces/recomendation";
import axiosInstance from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

export const useGetRecommendations = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  return useQuery({
    queryKey: ["recommendations", userId],
    queryFn: async () => {
      const response = await axiosInstance.get<ICoach[]>(
        `/athletes/${userId}/coach-recommendation`
      );
      return response.data;
    },
    enabled: !!userId,
  });
};
