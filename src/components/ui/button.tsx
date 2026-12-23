import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export function buttonVariants({
  variant = "outline",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-page disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
    variant === "primary" &&
      "bg-foreground text-page border border-foreground hover:opacity-90",
    variant === "secondary" &&
      "bg-subtle text-foreground border border-border hover:bg-hover",
    variant === "outline" &&
      "bg-surface text-foreground border border-border hover:border-foreground/40 hover:bg-subtle",
    variant === "ghost" &&
      "bg-transparent text-secondary hover:bg-subtle hover:text-foreground border border-transparent",
    size === "sm" && "h-8 px-2.5 text-xs",
    size === "md" && "h-9 px-3.5 text-sm",
    size === "lg" && "h-10 px-4 text-sm",
    size === "icon" && "h-9 w-9 p-0",
    className
  );
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "outline", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonVariants({ variant, size, className })}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
