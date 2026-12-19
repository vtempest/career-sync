import { cn } from "../lib/utils";

export interface EmptyStateProps {
  title: string;
  description?: string;
  className?: string;
}

export function EmptyState({ title, description, className }: EmptyStateProps) {
  return (
    <div className={cn("jl-empty", className)}>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
    </div>
  );
}
