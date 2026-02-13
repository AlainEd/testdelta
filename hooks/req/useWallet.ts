import axiosInstance from "@/lib/axios";
import { useSession } from "next-auth/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { IWalletStats, IWalletTransaction } from "@/interfaces/wallet";
import { IPaginate } from "@/interfaces/paginate";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { ICoach } from "@/interfaces/coach";

interface UseWalletParams {
  page?: number;
  page_size?: number;
}

export const useWallet = (params?: UseWalletParams) => {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  // Normalizar los parámetros - usar valores específicos en lugar de undefined
  const normalizedParams = {
    page: params?.page,
    page_size: params?.page_size,
  };

  return useQuery({
    queryKey: [
      "wallet",
      userId,
      normalizedParams.page,
      normalizedParams.page_size,
    ],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (userId) {
        queryParams.append("coach", userId.toString());
      }

      if (
        normalizedParams.page !== undefined &&
        normalizedParams.page !== null
      ) {
        queryParams.append("page", normalizedParams.page.toString());
      }

      if (
        normalizedParams.page_size !== undefined &&
        normalizedParams.page_size !== null
      ) {
        queryParams.append("page_size", normalizedParams.page_size.toString());
      }

      const queryString = queryParams.toString();
      const response = await axiosInstance.get<IPaginate<IWalletTransaction>>(
        `/coaches/wallet-transactions/${queryString ? `?${queryString}` : ""}`
      );
      return response.data;
    },
    enabled: !!userId,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    staleTime: 0, // Forzar que siempre se considere stale para refetch
  });
};

export const useWalletStats = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  return useQuery({
    queryKey: ["wallet-stats", userId],
    queryFn: async () => {
      const response = await axiosInstance.get<IWalletStats>(
        `/coaches/${userId}/dashboard/`
      );
      return response.data;
    },
    enabled: !!userId && userId !== undefined,
  });
};

export const useConnectStripe = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  return useMutation({
    mutationKey: ["connect-stripe", userId],
    mutationFn: async ({
      refresh_url,
      return_url,
    }: {
      refresh_url: string;
      return_url: string;
    }) => {
      if (!userId) {
        throw new Error("No user session found");
      }

      const formData = new FormData();
      formData.append("coach", userId.toString());
      formData.append("refresh_url", refresh_url);
      formData.append("return_url", return_url);

      try {
        const response = await axiosInstance.post<{
          account: string;
          account_link: string;
        }>(`/coaches/connect/`, formData);

        if (!response.data?.account_link) {
          throw new Error("No account_link received from server");
        }

        return response.data;
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("Failed to connect Stripe account");
      }
    },
    onError: (error: unknown) => {
      let errorMessage = "Failed to connect Stripe";
      
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.data) {
          const data = axiosError.response.data as { message?: string; detail?: string };
          errorMessage = data.message || data.detail || axiosError.message || errorMessage;
        } else {
          errorMessage = axiosError.message || errorMessage;
        }
      }
      
      toast.error("Failed to connect Stripe", {
        description: errorMessage,
      });
    },
  });
};

export const useGetStripeLoginLink = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  return useMutation({
    mutationKey: ["get-stripe-login-link", userId],
    mutationFn: async ({
      refresh_url,
      redirect_url,
    }: {
      refresh_url: string;
      redirect_url: string;
    }) => {
      if (!userId) {
        throw new Error("No user session found");
      }

      const queryParams = new URLSearchParams();
      queryParams.append("coach", userId.toString());
      queryParams.append("refresh_url", refresh_url);
      queryParams.append("return_url", redirect_url);

      try {
        const response = await axiosInstance.get<{
          account_link: string;
        }>(`/coaches/connect/?${queryParams.toString()}`);

        if (!response.data?.account_link) {
          throw new Error("No account_link received from server");
        }

        return response.data;
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("Failed to get Stripe login link");
      }
    },
    onError: (error: unknown) => {
      let errorMessage = "Failed to get Stripe login link";
      
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.data) {
          const data = axiosError.response.data as { message?: string; detail?: string };
          errorMessage = data.message || data.detail || axiosError.message || errorMessage;
        } else {
          errorMessage = axiosError.message || errorMessage;
        }
      }
      
      toast.error("Failed to get Stripe login link", {
        description: errorMessage,
      });
    },
  });
};


export const useCoach = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["coach", userId],
    queryFn: async () => {
      const response = await axiosInstance.get<ICoach>(`/coaches/${userId}/`);
      return response.data;
    },
    enabled: !!userId,
  });
};




export const useWithdrawFunds = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  return useMutation({
    mutationKey: ["withdraw-funds", userId],
    mutationFn: async (amount: number) => {
      if (!userId) {
        throw new Error("No user session found");
      }

      const formData = new FormData();
      formData.append("amount", amount.toString());
      formData.append("coach_id", userId.toString());

      const response = await axiosInstance.post<{
        error?: string;
        url?: string;
      }>(`/coaches/connect/payout/`, formData);

      if (response.data.error) {
        throw new Error(response.data.error);
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Withdrawal request submitted successfully");
    },
    onError: (error: Error | AxiosError) => {
      toast.error("Failed to withdraw funds", {
        description: error.message,
      });
    },
  });
};
