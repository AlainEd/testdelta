import {
  BillingCycle,
  ICoachSubscription,
  ISubscriptionPlan,
} from "@/interfaces/subscription";
import axiosInstance from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

/**
 * Hook to get coach subscriptions
 * @returns Coach subscriptions
 * @example
 * const { data: coachSubscriptions } = useCoachSubscriptions();
 * console.log(coachSubscriptions);
 */
export const useCoachSubscriptions = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const userRole = session?.user?.user?.platform_role;

  // Determinar los IDs basados en el rol del usuario
  const athleteId = userRole === "Athlete" ? userId : undefined;
  const coachId = userRole === "Coach" ? userId : undefined;

  return useQuery({
    queryKey: ["coach-subscriptions", athleteId, coachId],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (athleteId) {
        queryParams.append("athlete_id", athleteId.toString());
      }

      if (coachId) {
        queryParams.append("coach_id", coachId.toString());
      }

      const queryString = queryParams.toString();
      const url = `/athletes/subscriptions${
        queryString ? `?${queryString}` : ""
      }`;
      const response = await axiosInstance.get<ICoachSubscription[]>(url);
      return response.data;
    },
    enabled: !!(athleteId || coachId),
  });
};

/**
 * Hook to get subscription plans
 * @returns Subscription plans
 * @example
 * const { data: subscriptionPlans } = useGetSubscriptionPlans();
 * console.log(subscriptionPlans);
 */
export const useGetSubscriptionPlans = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  return useQuery({
    queryKey: ["subscription-plans", userId],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (userId) {
        queryParams.append("coach_id", userId.toString());
      }

      const queryString = queryParams.toString();
      const response = await axiosInstance.get<ISubscriptionPlan[]>(
        `/coaches/subscription-plans/?${queryString}`
      );
      return response.data;
    },
    enabled: !!userId,
  });
};

/**
 * Interface for creating a subscription plan
 * @param name - The name of the subscription plan
 * @param description - The description of the subscription plan
 * @param price - The price of the subscription plan
 * @param billing_cycle - The billing cycle of the subscription plan
 * @example
 * const { mutate: createSubscriptionPlan } = useCreateSubscriptionPlan();
 * createSubscriptionPlan({ name: "Basic", description: "Basic subscription plan", price: 100, billing_cycle: "month" });
 */
export interface ICreateSubscriptionPlan {
  name: string;
  description: string;
  price: number;
  billing_cycle: BillingCycle;
  features?: string[];
}

export const useCreateSubscriptionPlan = (type?: "session") => {
  const { data: session, update: updateSession } = useSession();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["create-subscription-plan", userId],
    mutationFn: async (data: ICreateSubscriptionPlan) => {
      if (!userId) {
        throw new Error("No user session found");
      }

      const formData = new FormData();
      formData.append("coach", userId.toString());
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("price", data.price.toString());
      formData.append(
        "billing_cycle",
        data.billing_cycle == BillingCycle.MONTHLY ? "month" : "year"
      );

      data.features &&
        data.features.forEach((feature, index) => {
          formData.append(`features[${index}]`, feature);
        });

      const response = await axiosInstance.post<ISubscriptionPlan>(
        "/coaches/subscription-plans/",
        formData
      );

      if (type === "session") {
        await updateSession({
          ...session,
          user: {
            ...session.user,
            has_subscriptions: true,
          },
        });
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscription-plans"] });
    },
  });
};

export interface IUpdateSubscriptionPlan {
  name?: string;
  description?: string;
  price?: number;
  billing_cycle?: BillingCycle;
  features?: string[];
}

export const useUpdateSubscriptionPlan = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["update-subscription-plan", userId],
    mutationFn: async ({
      planId,
      data,
    }: {
      planId: string | number;
      data: IUpdateSubscriptionPlan;
    }) => {
      if (!userId) {
        throw new Error("No user session found");
      }

      const formData = new FormData();
      if (data.name) formData.append("name", data.name);
      if (data.description !== undefined)
        formData.append("description", data.description);
      if (data.price !== undefined)
        formData.append("price", data.price.toString());
      if (data.billing_cycle)
        formData.append("billing_cycle", data.billing_cycle);

      if (data.features) {
        data.features.forEach((feature, index) => {
          formData.append(`features[${index}]`, feature);
        });
      }

      const response = await axiosInstance.patch<ISubscriptionPlan>(
        `/coaches/subscription-plans/${planId}/`,
        formData
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscription-plans"] });
    },
  });
};

export const useDeleteSubscriptionPlan = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["delete-subscription-plan", userId],
    mutationFn: async (planId: string | number) => {
      if (!userId) {
        throw new Error("No user session found");
      }

      const response = await axiosInstance.delete(
        `/coaches/subscription-plans/${planId}/`
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Plan deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["subscription-plans"] });
    },
    onError: (error) => {
      toast.error("Error deleting subscription plan");
    },
  });
};

export const useSubscribeToCoach = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["subscribe-to-coach", userId],
    mutationFn: async (subscriptionId: string | number) => {
      if (!userId) {
        throw new Error("No user session found");
      }

      const formData = new FormData();
      formData.append("athlete", userId.toString());
      formData.append("subscription_plan", subscriptionId.toString());

      const response = await axiosInstance.post<{ url: string }>(
        `/athletes/subscribe/`,
        formData
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coach-subscriptions"] });
    },
    onError: (error) => {
      toast.error("Error subscribing to coach");
    },
  });
};
