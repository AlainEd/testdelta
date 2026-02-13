import {
  getAthlete,
  getLabExams,
  updateAthlete,
  updateLabExam,
} from "@/services/athlete";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import axiosInstance from "@/lib/axios";
import { ILabExam } from "@/interfaces/athlete";
import { signOut } from "next-auth/react";

export type IUpdateAthlete = {
  firstName: string;
  lastName: string;
  gender: string;
  age: number;
  weight: number;
  weightUnit: "kg" | "lb" | "lbs";
  height: string;
};

// Hook simple para obtener atleta
export function useGetAthlete(athleteId?: string | number) {
  const { data: session } = useSession();
  const id = athleteId || session?.user?.id;

  return useQuery({
    queryKey: ["athlete", id],
    queryFn: async () => {
      const response = await getAthlete(id!.toString());
      return response.data;
    },
    enabled: !!id,
  });
}

export default function useAthlete() {
  const [loading, setLoading] = useState<boolean>(false);
  const { data: session, update: updateSession } = useSession();

  const update = async (value: Partial<IUpdateAthlete>) => {
    if (!session) {
      console.error("Session not found as");
      throw new Error("Session not found as");
    }

    setLoading(true);
    const { firstName, lastName, gender, age, weight, weightUnit, height } =
      value;

    try {
      const formData = new FormData();
      firstName && formData.append("first_name", firstName);
      lastName && formData.append("last_name", lastName);
      gender && formData.append("gender", gender);
      age && formData.append("age", age.toString());
      weight && formData.append("weight", weight.toString());
      weightUnit && formData.append("weight_unit", weightUnit);
      height && formData.append("height", height);

      const { data } = await updateAthlete(
        session.user.id.toString(),
        formData
      );

      if (data) {
        await updateSession({
          ...session,
          user: {
            ...session.user,
            gender: gender ? gender : session.user.gender,
            age: age ? age : session.user.age,
            weight: weight ? weight : session.user.weight,
            weight_unit: weightUnit ? weightUnit : session.user.weight_unit,
            height: height ? height : session.user.height,
            user: {
              ...session.user.user,
              first_name: firstName ? firstName : session.user.user.first_name,
              last_name: lastName ? lastName : session.user.user.last_name,
            },
          },
        });

        toast.success("Success", {
          description: "Athlete updated successfully",
        });

        return data;
      }
    } catch (error) {
      console.error("Error updating athlete", error);

      toast.error("Error", {
        description: "Error updating athlete",
      });
    } finally {
      setLoading(false);
    }
  };

  return { update, loading };
}

/**
 * Get Lab Exams
 * This function is used to get the lab exams for an athlete
 * @returns The lab exams for the athlete
 */
interface UseGetLabExamsParams {
  athleteId?: string | number;
  coachId?: string | number;
}

export function useGetLabExams(params?: UseGetLabExamsParams) {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const userRole = session?.user?.user?.platform_role;

  const athleteId =
    params?.athleteId ?? (userRole === "Athlete" ? userId : undefined);
  const coachId =
    params?.coachId ?? (userRole === "Coach" ? userId : undefined);

  return useQuery({
    queryKey: ["lab-exams", athleteId, coachId],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (athleteId) {
        queryParams.append("athlete", athleteId.toString());
      }

      if (coachId) {
        queryParams.append("coach", coachId.toString());
      }

      const queryString = queryParams.toString();

      const response = await axiosInstance.get<ILabExam[]>(
        `/athletes/lab-exams/${queryString ? `?${queryString}` : ""}`
      );
      return response.data;
    },
    enabled: !!(athleteId || coachId),
  });
}

export function useRequestLabExam(options?: { onSuccess?: () => void }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      description,
      athleteId,
    }: {
      title: string;
      description: string;
      athleteId: string | number;
    }) => {
      if (!session?.user?.id) {
        throw new Error("No user session found");
      }

      const formData = new FormData();

      title && formData.append("title", title);
      description && formData.append("description", description);
      formData.append("is_required", "True");
      formData.append("coach", session.user.id.toString());
      formData.append("athlete", athleteId.toString());

      const response = await axiosInstance.post(
        `/athletes/lab-exams/`,
        formData
      );
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lab-exams"] });
      toast.success("Success", {
        description: "Lab exam requested successfully",
      });
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to request lab exam", {
        description: error.message,
      });
    },
  });
}

export function useUpdateLabExam(options?: { onSuccess?: () => void }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      labExamId,
      file,
    }: {
      labExamId: string | number;
      file: File;
    }) => {
      if (!session?.user?.id) {
        throw new Error("No user session found");
      }

      const formData = new FormData();
      // El nombre del archivo va en el campo title
      formData.append("title", file.name);
      // El archivo va en el campo file
      formData.append("file", file);

      const response = await updateLabExam(
        labExamId.toString(),
        formData
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidar el cache de lab exams para refrescar la lista
      queryClient.invalidateQueries({ queryKey: ["lab-exams"] });
      toast.success("Success", {
        description: "Lab exam updated successfully",
      });
      // Ejecutar callback de éxito si existe
      options?.onSuccess?.();
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to update lab exam", {
        description: error.message,
      });
    },
  });
}

export function useUpdateAthlete() {
  const queryClient = useQueryClient();
  const { data: session, update: updateSession } = useSession();
  const athleteId = session?.user?.id;

  return useMutation({
    mutationFn: async ({
      firstName,
      lastName,
      avatar,
      removeAvatar,
      password,
    }: {
      firstName?: string;
      lastName?: string;
      avatar?: File | null;
      removeAvatar?: boolean;
      password?: string;
    }) => {
      if (!athleteId) {
        throw new Error("No athlete ID found");
      }

      const formData = new FormData();

      if (firstName !== undefined) {
        formData.append("first_name", firstName);
      }

      if (lastName !== undefined) {
        formData.append("last_name", lastName);
      }

      if (removeAvatar) {
        formData.append("avatar", "");
      } else if (avatar instanceof File) {
        formData.append("avatar", avatar);
      }

      if (password) {
        formData.append("password", password);
      }

      const response = await axiosInstance.patch(
        `/athletes/${athleteId}/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const updatedAthlete = response.data;

      if (updatedAthlete && updateSession && session) {
        await updateSession({
          ...session,
          user: {
            ...session.user,
            user: {
              ...session.user.user,
              first_name:
                updatedAthlete.user?.first_name ?? session.user.user.first_name,
              last_name:
                updatedAthlete.user?.last_name ?? session.user.user.last_name,
              avatar: updatedAthlete.user?.avatar ?? null,
              thumbnail:
                updatedAthlete.user?.thumbnail ?? session.user.user.thumbnail,
            },
          },
        });

        return updatedAthlete;
      }

      return updatedAthlete;
    },
    onSuccess: (data) => {
      if (athleteId) {
        queryClient.invalidateQueries({ queryKey: ["athlete", athleteId] });
      }
      toast.success("Success", {
        description: "Athlete updated successfully",
      });
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to update athlete", {
        description: error.message,
      });
    },
  });
}

export function useDeleteAthlete() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const athleteId = session?.user?.id;

  return useMutation({
    mutationFn: async () => {
      if (!athleteId) {
        throw new Error("No athlete session found");
      }

      await axiosInstance.delete(`/athletes/${athleteId}/`);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["athlete", athleteId] });
      toast.success("Success", {
        description: "Athlete deleted successfully",
      });

      try {
        await signOut({
          callbackUrl: "/auth/signin",
        });
      } catch (error) {
        console.error("Failed to sign out after athlete deletion", error);
      }
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to delete athlete", {
        description: error.message,
      });
    },
  });
}
