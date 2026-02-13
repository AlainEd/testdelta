import {
  signInWithPopup,
  GoogleAuthProvider,
  User,
  getIdToken
} from "firebase/auth";
import { auth as getFirebaseAuth } from "./firebase";
import axiosInstance from "./axios";
import { IUserResponse } from "@/interfaces/user";
import { signIn } from "next-auth/react";

/**
 * Autentica al usuario con Google usando Firebase Auth
 * @returns Promise con los datos del usuario autenticado
 */
export async function signInWithGoogle(): Promise<IUserResponse> {
  try {
    const provider = new GoogleAuthProvider();
    const auth = getFirebaseAuth();

    // Autenticar con Google usando Firebase
    const result = await signInWithPopup(auth, provider);
    const user: User = result.user;
    
    // Obtener el token de Firebase
    const firebaseIdToken = await getIdToken(user);
    
    // Enviar el token al backend
    const { data } = await axiosInstance.post<IUserResponse>(
      "/auth/athlete/google/",
      {
        access_token: firebaseIdToken,
      }
    );
    
    return data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Error en autenticación con Google:", error);
    
    // Manejar errores específicos
    if (error.code === "auth/popup-closed-by-user") {
      throw new Error("El popup de autenticación fue cerrado");
    } else if (error.code === "auth/cancelled-popup-request") {
      throw new Error("La solicitud de autenticación fue cancelada");
    } else if (error.code === "auth/popup-blocked") {
      throw new Error("El popup fue bloqueado. Por favor, permite popups para este sitio");
    }
    
    throw error;
  }
}

/**
 * Autentica con Google y crea sesión con NextAuth
 * @param redirectUrl URL a la que redirigir después del login exitoso
 */
export async function signInWithGoogleAndCreateSession() {
  try {
    // Autenticar con Firebase
    const userData = await signInWithGoogle();
    
    // Crear sesión con NextAuth usando las credenciales
    // Usamos un provider personalizado que acepta el token de Firebase
    const result = await signIn("credentials", {
      email: userData.user.email,
      password: "", // No necesario para Google auth
      type: "signin",
      redirect: false,
      isAdmin: false,
      // Pasamos los datos del usuario directamente
      customToken: userData.token,
      customUserData: JSON.stringify(userData),
    });
    
    if (result?.error) {
      throw new Error(result.error);
    }
    
    return { success: true, userData };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Error en signInWithGoogleAndCreateSession:", error);
    throw error;
  }
}
