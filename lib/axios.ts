import axios, { AxiosError } from "axios";
import { getSession, signOut } from "next-auth/react";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const session = await getSession();

    if (session && session.user.token) {
      config.headers["Authorization"] = `Token ${session.user.token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error instanceof AxiosError) {
      // Manejo específico para errores 401 y 403
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.error("User is not authenticated. Redirecting to sign in page");
        signOut({ callbackUrl: "/auth/signin" });
      }

      // Log completo del error para debugging
      console.error("❌ Axios error response:", {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers,
      });

      // Intentar extraer el mensaje de error del backend
      const errorMessage = 
        error.response?.data?.error || 
        error.response?.data?.message ||
        error.response?.data?.detail ||
        JSON.stringify(error.response?.data) ||
        error.message ||
        "An unexpected error occurred";

      const customError = new Error(errorMessage);
      (customError as AxiosError).response = error.response;
      throw customError as AxiosError;
    }

    console.error("An unknown error occurred sin axios", error);
    throw new Error("An unknown error occurred");
  }
);

export default axiosInstance;
