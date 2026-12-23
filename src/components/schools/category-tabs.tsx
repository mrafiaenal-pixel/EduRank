"use client";

import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types/school";

interface CategoryTabsProps {
  activeCategory: CategoryId;
  categoryCounts: Record<CategoryId, number>;
  onSelectCategory: (category: CategoryId) => void;
}

export function CategoryTabs({
  activeCategory,
  categoryCounts,
  onSelectCategory,
}: CategoryTabsProps) {
  return (
    <div className="border-b border-border">
      <div
        role="tablist"
        aria-label="Kategori pemeringkatan sekolah"
        className="-mb-px flex items-center gap-1 overflow-x-auto pb-px"
      >
        {CATEGORIES.map((category) => {
          const active = activeCategory === category.id;
          const count = categoryCounts[category.id] ?? 0;

          return (
            <button
              key={category.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onSelectCategory(category.id)}
              className={cn(
                "group relative inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors cursor-pointer",
                active
                  ? "border-foreground font-semibold text-foreground"
                  : "border-transparent font-medium text-secondary hover:border-border-strong/30 hover:text-foreground"
              )}
            >
              <span>{category.label}</span>
              <span
                className={cn(
                  "rounded-sm px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
                  active
                    ? "bg-foreground text-page"
                    : "bg-subtle text-muted group-hover:text-secondary"
                )}
              >
                {count.toLocaleString("id-ID")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
