import * as React from "react";
import { cn } from "../../lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "primary" | "muted" | "draft" | "published" | "closed";
}) {
  return (
    <span
      className={cn(
        "jl-badge",
        variant === "primary" && "jl-badge-primary",
        variant === "muted" && "jl-badge-muted",
        variant === "draft" && "jl-status-draft",
        variant === "published" && "jl-status-published",
        variant === "closed" && "jl-status-closed",
        className,
      )}
      {...props}
    />
  );
}
