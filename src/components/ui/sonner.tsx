"use client";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      richColors
      {...props}
      toastOptions={{
        classNames: {
          toast: "group rounded-lg border border-border bg-card text-card-foreground shadow-pop",
          title: "text-sm font-medium",
          description: "text-sm text-muted-foreground",
          actionButton: "bg-primary text-primary-foreground",
          success: "[&_[data-icon]]:text-emerald-600",
          error: "[&_[data-icon]]:text-destructive",
        },
      }}
    />
  );
}
