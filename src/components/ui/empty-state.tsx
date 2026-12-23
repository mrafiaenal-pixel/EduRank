import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-border bg-surface px-6 py-12 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-subtle text-secondary">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-secondary">{description}</p>
      {actionLabel && onAction ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onAction}
          className="mt-4"
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
