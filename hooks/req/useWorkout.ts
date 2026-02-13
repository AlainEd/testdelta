import { IWorkout } from "@/interfaces/athlete";
import axiosInstance from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

interface UseGetWorkoutParams {
  athleteId?: string | number;
  coachId?: string | number;
}

export const useGetWorkout = (params?: UseGetWorkoutParams) => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const userRole = session?.user?.user?.platform_role;

  // Determinar los IDs basados en el rol del usuario
  const athleteId =
    params?.athleteId || (userRole === "Athlete" ? userId : undefined);
  const coachId =
    params?.coachId || (userRole === "Coach" ? userId : undefined);

  return useQuery({
    queryKey: ["workout", athleteId, coachId],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (athleteId) {
        queryParams.append("athlete_id", athleteId.toString());
      }

      if (coachId) {
        queryParams.append("coach_id", coachId.toString());
      }

      const queryString = queryParams.toString();
      const url = `/athletes/workouts${queryString ? `?${queryString}` : ""}`;

      const response = await axiosInstance.get<IWorkout[]>(url);
      return response.data;
    },
    enabled: !!(athleteId || coachId),
  });
};

export function useCreateWorkout(options?: { onSuccess?: () => void }) {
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
      tag: string;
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

      const response = await axiosInstance.post(`/athletes/workouts/`, formData);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout"] });
      toast.success("Success", {
        description: "Workout created successfully",
      });
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to create workout", {
        description: error.message,
      });
    },
  });
}

export function useUpdateWorkout(options?: { onSuccess?: () => void }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workoutId,
      title,
      description,
      tag,
    }: {
      workoutId: string | number;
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
        `/athletes/workouts/${workoutId}/`,
        formData
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout"] });
      toast.success("Success", {
        description: "Workout updated successfully",
      });
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to update workout", {
        description: error.message,
      });
    },
  });
}

export function useDeleteWorkout(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (workoutId: string | number) => {
      await axiosInstance.delete(`/athletes/workouts/${workoutId}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout"] });
      toast.success("Success", {
        description: "Workout deleted successfully",
      });
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to delete workout", {
        description: error.message,
      });
    },
  });
}