"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, ChevronUp, GitCompareArrows, Trash2, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useCompare } from "@/hooks/use-compare";
import { MAX_COMPARE_SCHOOLS } from "@/lib/constants";
import { formatScore } from "@/lib/utils";

export function CompareDrawer() {
  const pathname = usePathname();
  const {
    selectedSchools,
    removeSchool,
    clearSchools,
    drawerOpen,
    setDrawerOpen,
  } = useCompare();

  if (selectedSchools.length === 0 || pathname.startsWith("/bandingkan")) {
    return null;
  }

  const compareHref = `/bandingkan?npsn=${selectedSchools
    .map((s) => encodeURIComponent(s.npsn))
    .join(",")}`;

  return (
    <aside
      aria-label="Panel perbandingan sekolah"
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-md rounded-md border border-border-strong/30 bg-surface shadow-lg"
    >
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setDrawerOpen(!drawerOpen)}
          className="flex items-center gap-2 text-left text-xs font-semibold tracking-tight text-foreground cursor-pointer"
        >
          <GitCompareArrows className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>
            Perbandingan Sekolah ({selectedSchools.length}/{MAX_COMPARE_SCHOOLS})
          </span>
          {drawerOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          )}
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={clearSchools}
            aria-label="Kosongkan daftar perbandingan"
            title="Hapus semua"
            className="rounded-sm p-1 text-muted hover:bg-subtle hover:text-foreground cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {drawerOpen ? (
        <div className="p-3">
          <ul className="space-y-1.5">
            {selectedSchools.map((school) => (
              <li
                key={school.npsn}
                className="flex items-center justify-between gap-2 rounded-sm border border-border bg-subtle/60 px-2.5 py-1.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">
                    {school.name}
                  </p>
                  <p className="font-mono text-[11px] text-muted tabular-nums">
                    {school.level} · Skor{" "}
                    {school.mainScore !== null
                      ? formatScore(school.mainScore)
                      : "N/A"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSchool(school.npsn)}
                  aria-label={`Hapus ${school.name} dari perbandingan`}
                  className="rounded-sm p-1 text-muted hover:bg-surface hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted">
              {selectedSchools.length < 2
                ? "Pilih minimal 2 sekolah"
                : "Siap dibandingkan"}
            </span>
            <Link
              href={compareHref}
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              Buka Perbandingan
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
