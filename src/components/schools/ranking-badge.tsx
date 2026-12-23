import { cn, formatRank } from "@/lib/utils";

interface RankingBadgeProps {
  rank: number | null;
  secondaryLabel?: string;
  highlightTop?: boolean;
}

export function RankingBadge({
  rank,
  secondaryLabel,
  highlightTop = true,
}: RankingBadgeProps) {
  const isTopThree = highlightTop && rank !== null && rank <= 3;

  return (
    <div className="inline-flex flex-col">
      <span
        className={cn(
          "inline-flex w-fit items-center rounded-sm border px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums",
          isTopThree
            ? "border-foreground bg-foreground text-page"
            : rank !== null
              ? "border-border bg-subtle text-foreground"
              : "border-border bg-transparent text-muted"
        )}
      >
        {formatRank(rank)}
      </span>
      {secondaryLabel ? (
        <span className="mt-0.5 font-mono text-[10px] text-muted tabular-nums">
          {secondaryLabel}
        </span>
      ) : null}
    </div>
  );
}
