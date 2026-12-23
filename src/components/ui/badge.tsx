import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "neutral" | "accent" | "success" | "warning" | "danger";
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-medium leading-none tracking-tight whitespace-nowrap",
        variant === "default" &&
          "border-foreground bg-foreground text-page",
        variant === "neutral" &&
          "border-border bg-subtle text-secondary",
        variant === "accent" &&
          "border-accent/30 bg-accent-soft text-accent",
        variant === "success" &&
          "border-success/30 bg-success-soft text-success",
        variant === "warning" &&
          "border-warning/30 bg-warning-soft text-warning",
        variant === "danger" &&
          "border-danger/30 bg-danger-soft text-danger",
        className
      )}
      {...props}
    />
  );
}
