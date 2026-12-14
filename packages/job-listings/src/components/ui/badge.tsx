import * as React from "react";
import type { DepartmentTone } from "../../types";
import { cn } from "../../lib/utils";

export function Badge({
  className,
  variant = "default",
  tone,
  withDot = false,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?:
    | "default"
    | "primary"
    | "muted"
    | "draft"
    | "published"
    | "closed"
    | "department";
  tone?: DepartmentTone;
  withDot?: boolean;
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
        variant === "department" && "jl-badge-department",
        tone && `jl-tone-${tone}`,
        className,
      )}
      {...props}
    >
      {withDot ? <span className="jl-badge-dot" aria-hidden="true" /> : null}
      {props.children}
    </span>
  );
}
