"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "dark" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "#212021",
          "--normal-text": "#ffffff",
          "--normal-border": "#2a2a2a",
          "--success-bg": "#212021",
          "--success-text": "#ffffff",
          "--success-border": "#2a2a2a",
          "--error-bg": "#212021",
          "--error-text": "#ffffff",
          "--error-border": "#2a2a2a",
          "--warning-bg": "#212021",
          "--warning-text": "#ffffff",
          "--warning-border": "#2a2a2a",
          "--info-bg": "#212021",
          "--info-text": "#ffffff",
          "--info-border": "#2a2a2a",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
