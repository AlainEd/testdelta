import { ICoach } from "@/interfaces/coach";
import { IPaginate } from "@/interfaces/paginate";
import { BillingCycle, FeeType } from "@/interfaces/subscription";
import axiosInstance from "@/lib/axios";
import { getCoachById } from "@/services/coach";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { signIn, signOut, useSession } from "next-auth/react";
import { toast } from "sonner";

interface UseGetAllCoachesParams {
  search?: string;
  page?: number;
  page_size?: number;
}

/**
 * Hook para obtener todos los coaches con paginación y búsqueda
 *
 * @param params - Parámetros opcionales para filtrar y paginar
 * @param params.search - Término de búsqueda para filtrar coaches
 * @param params.page - Número de página (por defecto 1)
 * @param params.page_size - Cantidad de elementos por página
 *
 * @example
 * ```tsx
 * // Obtener primera página con 10 coaches
 * const { data, isPending, isError } = useGetAllCoaches({ page: 1, page_size: 10 });
 *
 * // Buscar coaches con término de búsqueda
 * const { data } = useGetAllCoaches({ search: "John", page: 1, page_size: 10 });
 *
 * // Sin parámetros (obtiene la primera página con valores por defecto del backend)
 * const { data } = useGetAllCoaches();
 * ```
 */
export function useGetAllCoaches(params?: UseGetAllCoachesParams) {
  // Normalizar los parámetros para asegurar que siempre estén definidos en el queryKey
  const normalizedParams = {
    search: params?.search || undefined,
    page: params?.page ?? undefined,
    page_size: params?.page_size ?? undefined,
  };

  return useQuery({
    queryKey: [
      "coaches",
      normalizedParams.search,
      normalizedParams.page,
      normalizedParams.page_size,
    ],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (normalizedParams.search) {
        queryParams.append("search", normalizedParams.search);
      }
      if (normalizedParams.page !== undefined) {
        queryParams.append("page", normalizedParams.page.toString());
      }
      if (normalizedParams.page_size !== undefined) {
        queryParams.append("page_size", normalizedParams.page_size.toString());
      }

      const queryString = queryParams.toString();
      const response = await axiosInstance.get<IPaginate<ICoach>>(
        `/coaches/${queryString ? `?${queryString}` : ""}`
      );
      return response.data;
    },
    // Asegurar que se refetch cuando cambien los parámetros
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook para obtener un coach específico por su ID
 *
 * @param coachId - ID del coach a obtener
 * @param enabled - Si es false, la query no se ejecutará (útil para queries condicionales)
 *
 * @example
 * ```tsx
 * // Obtener coach con ID "123"
 * const { data: coach, isPending, isError } = useGetCoach("123");
 *
 * // Query condicional - solo se ejecuta si coachId existe
 * const { data: coach } = useGetCoach(coachId, { enabled: !!coachId });
 * ```
 */
export function useGetCoach(
  coachId: string | number,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ["coach", coachId],
    queryFn: async () => {
      const response = await getCoachById(coachId.toString());
      return response.data;
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!coachId,
  });
}

export function useUpdateCoach(coachInvitedId?: string, token?: string) {
  const queryClient = useQueryClient();
  const { data: session, update: updateSession } = useSession();
  const coachId = session?.user?.id;

  return useMutation({
    mutationFn: async ({
      firstName,
      lastName,
      phone,
      email,
      avatar,
      removeAvatar,
      password,
      title,
      meetingLink,
      description,
      whatIOffer,
      experience,
      status,
    }: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      email?: string;
      avatar?: File | null;
      removeAvatar?: boolean;
      password?: string;
      title?: string;
      meetingLink?: string;
      description?: string;
      whatIOffer?: string[];
      experience?: {
        title: string;
        description: string;
      }[];
      status?: string;
    }) => {
      const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
      const targetCoachId = token && coachInvitedId ? coachInvitedId : coachId;

      if (!targetCoachId) {
        throw new Error("No coach ID found");
      }

      const formData = new FormData();

      if (firstName !== undefined) {
        formData.append("first_name", firstName);
      }

      if (lastName !== undefined) {
        formData.append("last_name", lastName);
      }

      if (phone !== undefined) {
        formData.append("phone", phone);
      }

      if (removeAvatar) {
        formData.append("avatar", "");
      } else if (avatar instanceof File) {
        formData.append("avatar", avatar);
      }

      if (password) {
        formData.append("password", password);
      }

      if (title !== undefined) {
        formData.append("title", title);
      }

      if (meetingLink !== undefined) {
        formData.append("meeting_link", meetingLink);
      }

      if (description !== undefined) {
        formData.append("description", description);
      }

      whatIOffer?.forEach((offer, index) => {
        formData.append(`offerings[${index}]`, offer);
      });

      experience?.forEach((exp, index) => {
        formData.append(`experience[${index}]title`, exp.title);
        formData.append(`experience[${index}]description`, exp.description);
      });

      if (status !== undefined) {
        formData.append("status", status);
      }

      let response;

      if (token) {
        // Si hay token, usar axios directamente con Authorization header
        response = await axios.patch<ICoach>(
          `${BASE_URL}/coaches/${targetCoachId}/`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Token ${token}`,
            },
          }
        );
      } else {
        // Si no hay token, usar axiosInstance (maneja la sesión automáticamente)
        response = await axiosInstance.patch<ICoach>(
          `/coaches/${targetCoachId}/`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      const updatedCoach = response.data;

      // Solo actualizar la sesión si no hay token (es una actualización autenticada)
      if (!token && updatedCoach && updateSession && session) {
        await updateSession({
          ...session,
          user: {
            ...session.user,
            user: {
              ...session.user.user,
              first_name:
                updatedCoach.user?.first_name ?? session.user.user.first_name,
              last_name:
                updatedCoach.user?.last_name ?? session.user.user.last_name,
              avatar: updatedCoach.user?.avatar ?? null,
              thumbnail:
                updatedCoach.user?.thumbnail ?? session.user.user.thumbnail,
              phone: updatedCoach.user?.phone ?? session.user.user.phone,
            },
          },
        });

        return updatedCoach;
      } else {
        const responseNextAuth = await signIn("credentials", {
          email: email,
          password: password,
          type: "signin",
          redirect: false,
          isAdmin: false,
        });

        if (responseNextAuth?.error) {
          throw new Error("Failed to sign in");
        }

        return responseNextAuth;
      }
    },
    onSuccess: (data) => {
      const targetCoachId = token && coachInvitedId ? coachInvitedId : coachId;
      if (targetCoachId) {
        queryClient.invalidateQueries({ queryKey: ["coach", targetCoachId] });
      }
      queryClient.invalidateQueries({ queryKey: ["coaches"] });
      toast.success("Success", {
        description: "Coach updated successfully",
      });
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to update coach", {
        description: error.message,
      });
    },
  });
}

export function useDeleteCoach(coachIdToDelete?: string | number) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const currentCoachId = session?.user?.id;
  const targetCoachId = coachIdToDelete || currentCoachId;

  return useMutation({
    mutationFn: async () => {
      if (!targetCoachId) {
        throw new Error("No coach ID found");
      }

      await axiosInstance.delete(`/coaches/${targetCoachId}/`);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["coach", targetCoachId] });
      queryClient.invalidateQueries({ queryKey: ["coaches"] });
      toast.success("Success", {
        description: "Coach deleted successfully",
      });

      // Solo hacer sign out si es el coach actual eliminándose a sí mismo
      if (!coachIdToDelete && currentCoachId) {
        try {
          await signOut({
            callbackUrl: "/auth/signin",
          });
        } catch (error) {
          console.error("Failed to sign out after coach deletion", error);
        }
      }
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to delete coach", {
        description: error.message,
      });
    },
  });
}

export function useCreateInvitationCoach() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      firstName,
      lastName,
      credentials,
      phone,
      email,
      feeType,
      feePercentage,
      fixedFeeAmount,
      billingCycle,
    }: {
      firstName: string;
      lastName: string;
      credentials?: string;
      phone: string;
      email: string;
      feeType: FeeType;
      feePercentage?: number;
      fixedFeeAmount?: number;
      billingCycle?: BillingCycle;
    }) => {
      const formData = new FormData();
      formData.append("first_name", firstName);
      formData.append("last_name", lastName);
      formData.append("phone", phone);
      formData.append("email", email);

      if (credentials) {
        formData.append("credentials", credentials);
      }

      formData.append("fee_type", feeType.toString());
      formData.append("fee_percentage", feePercentage?.toString() ?? "");
      formData.append("fixed_fee_amount", fixedFeeAmount?.toString() ?? "");
      formData.append("billing_cycle", billingCycle?.toString() ?? "");

      const response = await axiosInstance.post<{
        message?: string;
        error?: string;
      }>(`/coaches/invite/`, formData);

      if (response.data.error) {
        throw new Error(response.data.error);
      }

      return response.data.message;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["coaches"] });
      toast.success("Success", {
        description: "Coach invitation created successfully",
      });
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to create coach invitation", {
        description: error.message,
      });
    },
  });
}
