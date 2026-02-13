"use client";

import React from "react";
import { Loader2, RefreshCw, AlertCircle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface QueryStateHandlerProps {
  isPending?: boolean;
  isError?: boolean;
  error?: Error | null;
  isEmpty?: boolean;
  onRetry?: () => void;
  children: React.ReactNode;
  loadingComponent?: React.ReactNode;
  errorTitle?: string;
  errorMessage?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  className?: string;
}

/**
 * Componente reutilizable para manejar estados de queries de TanStack Query
 *
 * @example
 * ```tsx
 * const { data, isPending, isError, error, refetch } = useGetLabExams();
 *
 * return (
 *   <QueryStateHandler
 *     isPending={isPending}
 *     isError={isError}
 *     error={error}
 *     isEmpty={!data || data.length === 0}
 *     onRetry={() => refetch()}
 *   >
 *     {data.map(item => <Item key={item.id} />)}
 *   </QueryStateHandler>
 * );
 * ```
 */
export function QueryStateHandler({
  isPending = false,
  isError = false,
  error = null,
  isEmpty = false,
  onRetry,
  children,
  loadingComponent,
  errorTitle = "Error loading data",
  errorMessage,
  emptyTitle = "No data available",
  emptyMessage = "No results found.",
  emptyIcon,
  className = "",
}: QueryStateHandlerProps) {
  // Estado de carga
  if (isPending) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }

    return (
      <div
        className={`flex flex-col items-center justify-center py-12 space-y-4 ${className}`}
      >
        <Loader2 className="w-8 h-8 animate-spin text-[#3759dd]" />
        <p className="text-white/60 text-sm">Loading...</p>
      </div>
    );
  }

  // Estado de error
  if (isError) {
    return (
      <div
        className={`flex flex-col items-center justify-center py-12 space-y-4 ${className}`}
      >
        <AlertCircle className="w-12 h-12 text-red-500/60" />
        <div className="text-center space-y-2">
          <p className="text-white text-lg font-medium">{errorTitle}</p>
          <p className="text-white/60 text-sm">
            {errorMessage ||
              error?.message ||
              "An error occurred while loading the data"}
          </p>
        </div>
        {onRetry && (
          <Button variant="secondary" onClick={onRetry} className="mt-2">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        )}
      </div>
    );
  }

  // Estado vacío
  if (isEmpty) {
    return (
      <div
        className={`flex flex-col items-center justify-center py-12 space-y-4 ${className}`}
      >
        {emptyIcon || <Inbox className="w-12 h-12 text-white/40" />}
        <div className="text-center space-y-2">
          <p className="text-white text-lg font-medium">{emptyTitle}</p>
          <p className="text-white/60 text-sm">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  // Contenido normal
  return <>{children}</>;
}

/**
 * Componente de skeleton para estados de carga personalizados
 * Útil cuando necesitas mostrar un skeleton específico del contenido
 */
export function QueryStateSkeleton({
  count = 3,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-[rgba(255,255,255,0.02)] border border-[#313843] rounded-[8px] h-[75px] relative overflow-hidden"
        >
          {/* Skeleton para la imagen del examen */}
          <div className="absolute left-0 top-0 w-[86px] h-[75px]">
            <Skeleton className="w-full h-full rounded-none" />
          </div>

          {/* Skeleton para el contenido */}
          <div className="absolute left-[110px] top-1/2 -translate-y-1/2 flex flex-col justify-center space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>

          {/* Skeleton para el botón de menú */}
          <div className="absolute right-[22px] top-1/2 -translate-y-1/2">
            <Skeleton className="w-5 h-5 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
