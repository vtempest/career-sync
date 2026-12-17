import * as React from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "destructive";
  size?: "default" | "sm";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "default", type = "button", ...props },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "jl-btn",
        variant === "primary" && "jl-btn-primary",
        variant === "secondary" && "jl-btn-secondary",
        variant === "outline" && "jl-btn-outline",
        variant === "ghost" && "jl-btn-ghost",
        variant === "destructive" && "jl-btn-destructive",
        size === "sm" && "jl-btn-sm",
        className,
      )}
      {...props}
    />
  ),
);

Button.displayName = "Button";
