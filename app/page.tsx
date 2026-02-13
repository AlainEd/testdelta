"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import LogoPeakPreformance from "@/components/ui/logo-peak-preformance";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Si está cargando, no hacer nada
    if (status === "loading") {
      return;
    }

    // Si no hay sesión, redirigir a signin
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    // Obtener el rol del usuario
    const userRole = session.user?.user?.platform_role;

    // Redirigir según el rol
    if (userRole === "Athlete") {
      router.push("/client/dashboard");
    } else if (userRole === "Coach") {
      router.push("/coach/dashboard");
    } else if (userRole === "Admin") {
      router.push("/admin/coaches");
    } else {
      // Si no tiene rol reconocido, redirigir a signin
      router.push("/auth/signin");
    }
  }, [session, status, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
      <div className="flex flex-col items-center gap-8">
        <LogoPeakPreformance />
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-white/60" />
          <p className="text-sm font-medium text-white/60">Loading...</p>
        </div>
      </div>
    </div>
  );
}
