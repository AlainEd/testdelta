"use client";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Session } from "next-auth";

const REGISTRATION_STEPS = {
  PROFILE: 0,
  SUBSCRIPTION: 1,
  COMPLETED: 2,
} as const;

const STEP_PARAMS = {
  [REGISTRATION_STEPS.PROFILE]: "profile",
  [REGISTRATION_STEPS.SUBSCRIPTION]: "subscription",
} as const;

type ContextValue = {
  selectedStep: number;
  setSelectedStep: React.Dispatch<React.SetStateAction<number>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
};

const RegisterCoachContext = createContext<ContextValue>({} as ContextValue);

const getStepFromParam = (step: string | null): number => {
  switch (step) {
    case STEP_PARAMS[REGISTRATION_STEPS.PROFILE]:
      return REGISTRATION_STEPS.PROFILE;
    case STEP_PARAMS[REGISTRATION_STEPS.SUBSCRIPTION]:
      return REGISTRATION_STEPS.SUBSCRIPTION;
    default:
      return REGISTRATION_STEPS.COMPLETED;
  }
};

const determineStepFromSession = (session: Session): number => {
  const {
    user,
  } = session.user;

  if (!user.avatar) {
    return REGISTRATION_STEPS.PROFILE;
  } 
  
  if (!session.user.has_subscriptions) {
    return REGISTRATION_STEPS.SUBSCRIPTION;
  }

  return REGISTRATION_STEPS.COMPLETED;
};

export const RegisterCoachProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const [selectedStep, setSelectedStep] = useState<number>(
    REGISTRATION_STEPS.PROFILE
  );
  const [loading, setLoading] = useState<boolean>(false); // cambiar a true cuando se implemente la autenticación
  const [hasInitialized, setHasInitialized] = useState<boolean>(false);

  useEffect(() => {
    const step = searchParams.get("step");

    if (!step) {
      return;
    }

    const newStep = getStepFromParam(step);
    setSelectedStep(newStep);

    if (step) {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    // Evitar ejecuciones múltiples o cuando está cargando
    if (hasInitialized || status === "loading") {
      return;
    }

    // Usar setTimeout para evitar prerenderizado
    const timer = setTimeout(() => {
      if (session) {
        const newStep = determineStepFromSession(session);

        setSelectedStep(newStep);

        if (newStep === REGISTRATION_STEPS.COMPLETED) {
          // router.push("/");
        } else {
          // Si no está completado, redirigir al paso correspondiente
          const stepParam = STEP_PARAMS[newStep as keyof typeof STEP_PARAMS];
          if (stepParam) {
            router.push(`/auth/signup-coach?step=${stepParam}`);
          }
        }
      } else {
        // Si no hay sesión, ir a la página de login
        router.push("/auth/signin");
      }

      setLoading(false);
      setHasInitialized(true);
    }, 0);

    return () => clearTimeout(timer);
  }, [session, router, searchParams, hasInitialized, status]);

  const values = {
    selectedStep,
    setSelectedStep,
    loading,
    setLoading,
  };

  return (
    <RegisterCoachContext.Provider value={values}>
      {children}
    </RegisterCoachContext.Provider>
  );
};

export const useRegisterCoachContext = () => useContext(RegisterCoachContext);
