import { IUserResponse } from "@/interfaces/user";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { AxiosError } from "axios";
import NextAuth, { AuthOptions, Session } from "next-auth";
import axiosInstance from "./axios";

export const authOptions: AuthOptions = {
  pages: {
    signIn: "/auth/signin",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "email", type: "email", placeholder: "test@text.com" },
        password: {
          label: "password",
          type: "password",
          placeholder: "password",
        },
        // otp_code: { label: "OTP Code", type: "text", placeholder: "123456" },
        type: { label: "type", type: "boolean", placeholder: "auth type" }, // signin or signup
        isAdmin: { label: "isAdmin", type: "boolean", placeholder: "false" },
        googleToken: { label: "googleToken", type: "text", placeholder: "Google token" },
        googleUserData: { label: "googleUserData", type: "text", placeholder: "Google user data" },
      },
      async authorize(credentials) {
        if (!credentials) throw new Error("Missing credentials");

        try {
          // Si hay googleToken y googleUserData, significa que viene de autenticación con Google
          if (credentials.googleToken && credentials.googleUserData) {
            try {
              const userData = JSON.parse(credentials.googleUserData) as IUserResponse;
              return buildUserResponse(userData);
            } catch (parseError) {
              console.error("Error parsing Google user data:", parseError);
              throw new Error("Error al procesar datos de Google");
            }
          }

          if (credentials.isAdmin === "true") {
            console.log("entro por admin", credentials);
            const { data } = await axiosInstance.post<IUserResponse>(
              "/auth/user/login/",
              credentials
            );
            return buildUserResponse(data);
          } else {
            if (credentials.type === "signup") {
              const payload = {
                email: credentials.email,
                password: credentials.password,
              };
              const { data } = await axiosInstance.post<IUserResponse>(
                "/athletes/",
                payload
              );

              return buildUserResponse(data);
            } else {
              const { data } = await axiosInstance.post<IUserResponse>(
                "/auth/user/login/",
                credentials
              );

              return buildUserResponse(data);
            }
          }
        } catch (error) {
          console.error("Authentication error:", error);

          const err = error as AxiosError<{ error: string }>;
          const message =
            err.response?.data?.error || "An error occurred while logging in";
          throw new Error(message);
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET as string,
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (trigger === "update") {
        return {
          ...token,
          ...session.user,
        };
      }

      if (user) {
        if (account?.provider === "google" && user.customData) {
          const dataUser = user.customData as IUserResponse;
          user.customData = null;
          return {
            ...dataUser,
          };
        }

        return { ...token, ...user };
      }

      return token;
    },
    async session({ session, token }) {
      session.user = token as Session["user"];
      return session;
    },
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          const firebaseApiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
          
          const firebaseAuthResponse = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${firebaseApiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                postBody: `id_token=${account.id_token}&providerId=google.com`,
                requestUri: process.env.NEXTAUTH_URL,
                returnIdpCredential: true,
                returnSecureToken: true,
              }),
            }
          );

          if (!firebaseAuthResponse.ok) {
            const errorData = await firebaseAuthResponse.json();
            console.error("Firebase auth error:", errorData);
            throw new Error(`Firebase authentication failed: ${errorData.error?.message}`);
          }

          const firebaseData = await firebaseAuthResponse.json();
          const firebaseIdToken = firebaseData.idToken;

          const { data } = await axiosInstance.post<IUserResponse>(
            "/auth/athlete/google/",
            {
              access_token: firebaseIdToken,
            }
          );

          if (data) {
            user.customData = data;
            return true;
          } else {
            return "/auth/signin/?error=google_signin_failed";
          }
        } catch (error) {
          console.error("Error message:", error);
          return "/auth/signin/?error=google_signin_failed";
        }
      }

      return true;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 12 * 60 * 60, // 12 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
  logger: {
    error(code, metadata) {
      console.error(code, metadata);
    },
  },
};

function buildUserResponse(data: IUserResponse) {
  return {
    id: data.id as unknown as string,
    gender: data.gender,
    age: data.age,
    weight: data.weight,
    weight_unit: data.weight_unit,
    height: data.height,
    stripe_customer_id: data.stripe_customer_id,
    user: data.user,
    token: data.token,
    has_subscriptions: data.has_subscriptions,
    customData: null,
  };
}

export const handler = NextAuth(authOptions);
