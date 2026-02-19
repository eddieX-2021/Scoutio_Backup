"use client";

import hotToast from "react-hot-toast";

export type ToastInput = {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
  duration?: number;
};

function joinTitleDesc(title?: string, description?: string) {
  if (title && description) return `${title}\n${description}`;
  return title || description || "";
}

export function useToast() {
  function toast({
    title,
    description,
    variant = "default",
    duration = 4000,
  }: ToastInput) {
    const message = joinTitleDesc(title, description);

    if (variant === "destructive") {
      hotToast.error(message, { duration });
      return;
    }

    hotToast.success(message, { duration });
  }

  return { toast };
}
