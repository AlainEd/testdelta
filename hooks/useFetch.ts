"use client";
import axiosInstance from "@/lib/axios";
import { useState } from "react";
import { z } from "zod";
import { AxiosRequestConfig } from "axios";

interface UseFetchResult<T> {
  data: T | null;
  setData: (data: T | null) => void;
  isLoading: boolean;
  error: Error | null;
  fetchData: (path: string, options?: AxiosRequestConfig) => Promise<void>;
}

export function useFetch<T>(schema?: z.ZodType<T>): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = async (path: string, options?: AxiosRequestConfig) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axiosInstance.get(path, {
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
      });

      if (schema) {
        try {
          const validatedData = schema.parse(response.data);
          setData(validatedData);
        } catch (validationError) {
          console.error("Error de validación:", validationError);
          setError(
            validationError instanceof Error
              ? validationError
              : new Error("Error de validación")
          );
        }
      } else {
        setData(response.data);
      }
    } catch (err) {
      console.error("Error de fetch:", err);
      setError(err instanceof Error ? err : new Error("An error occurred"));
    } finally {
      setIsLoading(false);
    }
  };

  return { data, setData, isLoading, error, fetchData };
}
