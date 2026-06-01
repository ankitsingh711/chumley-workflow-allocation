"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";

export function toast(input: { title: string; description?: string; variant?: "default" | "destructive" | "success" }) {
  useUiStore.getState().pushToast(input);
}

export function Toaster() {
  const toasts = useUiStore((state) => state.toasts);
  const dismissToast = useUiStore((state) => state.dismissToast);

  useEffect(() => {
    const timers = toasts.map((item) => window.setTimeout(() => dismissToast(item.id), 4500));
    return () => timers.forEach(window.clearTimeout);
  }, [dismissToast, toasts]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((item) => (
        <div
          key={item.id}
          className={cn(
            "rounded-lg border bg-card p-4 text-card-foreground shadow-lg",
            item.variant === "destructive" && "border-destructive/40",
            item.variant === "success" && "border-success/40"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">{item.title}</div>
              {item.description ? <p className="mt-1 text-sm text-muted-foreground">{item.description}</p> : null}
            </div>
            <Button aria-label="Dismiss notification" size="icon" variant="ghost" className="size-7" onClick={() => dismissToast(item.id)}>
              <X />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
