import { IDiet } from "@/interfaces/athlete";
import axiosInstance from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

interface UseGetDietParams {
  athleteId?: string | number;
  coachId?: string | number;
}

export const useGetDiet = (params?: UseGetDietParams) => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const userRole = session?.user?.user?.platform_role;

  // Determinar los IDs basados en el rol del usuario
  const athleteId = params?.athleteId || (userRole === "Athlete" ? userId : undefined);
  const coachId = params?.coachId || (userRole === "Coach" ? userId : undefined);

  return useQuery({
    queryKey: ["diet", athleteId, coachId],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      
      if (athleteId) {
        queryParams.append("athlete_id", athleteId.toString());
      }
      
      if (coachId) {
        queryParams.append("coach_id", coachId.toString());
      }

      const queryString = queryParams.toString();
      const url = `/athletes/diet${queryString ? `?${queryString}` : ""}`;
      
      const response = await axiosInstance.get<IDiet[]>(url);
      return response.data;
    },
    enabled: !!(athleteId || coachId),
  });
};

export function useCreateDiet(options?: { onSuccess?: () => void }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      description,
      tag,
      athleteId,
    }: {
      title: string;
      description: string;
      tag?: string;
      athleteId: string | number;
    }) => {
      if (!session?.user?.id) {
        throw new Error("No user session found");
      }

      const formData = new FormData();

      title && formData.append("title", title);
      description && formData.append("description", description);
      tag && formData.append("tag", tag);
      formData.append("coach", session.user.id.toString());
      formData.append("athlete", athleteId.toString());

      const response = await axiosInstance.post(
        `/athletes/diet/`,
        formData
      );
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["diet"] });
      toast.success("Success", {
        description: "Diet created successfully",
      });
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to create diet", {
        description: error.message,
      });
    },
  });
}

export function useUpdateDiet(options?: { onSuccess?: () => void }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      dietId,
      title,
      description,
      tag,
    }: {
      dietId: string | number;
      title?: string;
      description?: string;
      tag?: string;
    }) => {
      if (!session?.user?.id) {
        throw new Error("No user session found");
      }

      const formData = new FormData();

      if (title) formData.append("title", title);
      if (description) formData.append("description", description);
      if (tag) formData.append("tag", tag);

      const response = await axiosInstance.patch(
        `/athletes/diet/${dietId}/`,
        formData
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["diet"] });
      toast.success("Success", {
        description: "Diet updated successfully",
      });
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to update diet", {
        description: error.message,
      });
    },
  });
}

export function useDeleteDiet(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dietId: string | number) => {
      await axiosInstance.delete(`/athletes/diet/${dietId}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["diet"] });
      toast.success("Success", {
        description: "Diet deleted successfully",
      });
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to delete diet", {
        description: error.message,
      });
    },
  });
}