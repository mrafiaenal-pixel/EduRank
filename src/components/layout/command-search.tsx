"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatRank, formatScore } from "@/lib/utils";
import type { School, SchoolsApiResponse } from "@/types/school";

interface CommandSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandSearch({ open, onOpenChange }: CommandSearchProps) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<School[]>([]);
  const [loading, setLoading] = React.useState(false);

  const closeSearch = React.useCallback(() => {
    setQuery("");
    onOpenChange(false);
  }, [onOpenChange]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          closeSearch();
        } else {
          onOpenChange(true);
        }
      } else if (e.key === "Escape" && open) {
        closeSearch();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange, closeSearch]);

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const qs = new URLSearchParams({
          q: query.trim(),
          limit: "8",
          page: "1",
        });
        const res = await fetch(`/api/schools?${qs.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const payload = (await res.json()) as SchoolsApiResponse;
          setResults(payload.data);
        }
      } catch {
        // Ignore abort errors
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  const navigateToSchool = (npsn: string) => {
    closeSearch();
    router.push(`/sekolah/${npsn}`);
  };

  const navigateToFilteredList = () => {
    const trimmed = query.trim();
    closeSearch();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat sekolah"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-md border border-border bg-surface shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && query.trim()) {
                navigateToFilteredList();
              }
            }}
            placeholder="Cari nama sekolah, NPSN, kota, kabupaten, atau provinsi..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
            aria-label="Kata kunci pencarian sekolah"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="rounded-sm p-1 text-muted hover:bg-subtle hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
          <kbd className="hidden rounded-sm border border-border bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-border">
          {loading ? (
            <div className="px-4 py-6 text-center text-xs text-muted">
              Mencari sekolah...
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-secondary">
              Tidak ditemukan sekolah yang cocok untuk &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((school) => (
              <button
                key={school.id}
                type="button"
                onClick={() => navigateToSchool(school.npsn)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-hover cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-foreground">
                      {school.name}
                    </span>
                    <Badge variant="neutral">{school.level}</Badge>
                    {school.isSimulated ? (
                      <Badge variant="warning">Simulasi</Badge>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-secondary">
                    <span className="font-mono">NPSN {school.npsn}</span> ·{" "}
                    {school.city}, {school.province}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="text-right">
                    <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
                      {formatRank(school.nationalRank)}
                    </div>
                    <div className="font-mono text-[11px] text-muted tabular-nums">
                      {school.mainScore !== null
                        ? formatScore(school.mainScore)
                        : "N/A"}
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-muted"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-subtle px-4 py-2 text-[11px] text-muted">
          <span>Tekan Enter untuk melihat semua hasil di tabel</span>
          <button
            type="button"
            onClick={navigateToFilteredList}
            className="font-medium text-accent hover:underline cursor-pointer"
          >
            Terapkan ke direktori
          </button>
        </div>
      </div>
    </div>
  );
}
