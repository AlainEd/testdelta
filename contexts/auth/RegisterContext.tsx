"use client";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Session } from "next-auth";

const REGISTRATION_STEPS = {
  PERSONAL_INFO: 0,
  AGE: 1,
  WEIGHT: 2,
  HEIGHT: 3,
  COMPLETED: 4,
} as const;

const STEP_PARAMS = {
  [REGISTRATION_STEPS.PERSONAL_INFO]: "personal-information",
  [REGISTRATION_STEPS.AGE]: "age",
  [REGISTRATION_STEPS.WEIGHT]: "weight",
  [REGISTRATION_STEPS.HEIGHT]: "height",
} as const;

type ContextValue = {
  selectedStep: number;
  setSelectedStep: React.Dispatch<React.SetStateAction<number>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
};

const RegisterContext = createContext<ContextValue>({} as ContextValue);

const getStepFromParam = (step: string | null): number => {
  switch (step) {
    case STEP_PARAMS[REGISTRATION_STEPS.PERSONAL_INFO]:
      return REGISTRATION_STEPS.PERSONAL_INFO;
    case STEP_PARAMS[REGISTRATION_STEPS.AGE]:
      return REGISTRATION_STEPS.AGE;
    case STEP_PARAMS[REGISTRATION_STEPS.WEIGHT]:
      return REGISTRATION_STEPS.WEIGHT;
    case STEP_PARAMS[REGISTRATION_STEPS.HEIGHT]:
      return REGISTRATION_STEPS.HEIGHT;
    default:
      return REGISTRATION_STEPS.COMPLETED;
  }
};

const determineStepFromSession = (session: Session): number => {
  const {
    user,
    gender,
    age,
    weight,
    height,
  } = session.user;

  console.log(user, gender, age, weight, height);
  if (!user.first_name || !user.last_name || !gender) {
    return REGISTRATION_STEPS.PERSONAL_INFO;
  }

  if (!age) {
    return REGISTRATION_STEPS.AGE;
  }

  if (!weight) {
    return REGISTRATION_STEPS.WEIGHT;
  }

  if (!height) {
    return REGISTRATION_STEPS.HEIGHT;
  }

  return REGISTRATION_STEPS.COMPLETED;
};

export const RegisterProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const [selectedStep, setSelectedStep] = useState<number>(
    REGISTRATION_STEPS.PERSONAL_INFO
  );
  const [loading, setLoading] = useState<boolean>(true);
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
          router.push("/");
        } else {
          // Si no está completado, redirigir al paso correspondiente
          const stepParam = STEP_PARAMS[newStep as keyof typeof STEP_PARAMS];
          if (stepParam) {
            router.push(`/auth/signup?step=${stepParam}`);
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
    <RegisterContext.Provider value={values}>
      {children}
    </RegisterContext.Provider>
  );
};

export const useRegisterContext = () => useContext(RegisterContext);
