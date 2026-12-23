"use client";

import * as React from "react";
import { Loader2, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MAX_COMPARE_SCHOOLS } from "@/lib/constants";
import { formatRank } from "@/lib/utils";
import type { CategoryId, School, SchoolsApiResponse } from "@/types/school";

interface CompareSelectorProps {
  selectedSchools: School[];
  onAdd: (school: School) => void;
  onLoadPreset: (schools: School[]) => void;
}

const PRESETS: { label: string; category: CategoryId }[] = [
  { label: "Top 3 SMA", category: "sma" },
  { label: "Top 3 SMK", category: "smk" },
  { label: "Top 3 MAN/MA", category: "man-ma" },
  { label: "Top 3 SMP/MTs", category: "smp-mts" },
];

export function CompareSelector({
  selectedSchools,
  onAdd,
  onLoadPreset,
}: CompareSelectorProps) {
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [candidates, setCandidates] = React.useState<School[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [presetCategory, setPresetCategory] = React.useState<CategoryId>("sma");
  const [searchCategory, setSearchCategory] =
    React.useState<CategoryId>("menengah");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedSet = React.useMemo(
    () => new Set(selectedSchools.map((s) => s.npsn)),
    [selectedSchools]
  );

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const qs = new URLSearchParams({
          category: searchCategory,
          q: query.trim(),
          limit: "10",
          page: "1",
        });
        const res = await fetch(`/api/schools?${qs.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const payload = (await res.json()) as SchoolsApiResponse;
          setCandidates(
            payload.data.filter((item) => !selectedSet.has(item.npsn))
          );
        }
      } catch {
        // Ignore abort
      } finally {
        setSearching(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, searchCategory, selectedSet]);

  const isFull = selectedSchools.length >= MAX_COMPARE_SCHOOLS;

  const handleLoadPreset = async (category: CategoryId) => {
    setPresetCategory(category);
    const res = await fetch(`/api/schools?category=${category}&limit=3&page=1`);
    if (res.ok) {
      const payload = (await res.json()) as SchoolsApiResponse;
      if (payload.data.length > 0) {
        onLoadPreset(payload.data.slice(0, 3));
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div ref={containerRef} className="relative flex flex-1 max-w-2xl gap-2">
          <select
            aria-label="Filter kategori pencarian sekolah"
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value as CategoryId)}
            className="h-9 rounded-sm border border-border bg-surface px-2.5 text-xs font-medium text-foreground focus:border-accent focus:outline-none cursor-pointer"
          >
            <option value="menengah">SMA/SMK/MA</option>
            <option value="sma">Khusus SMA</option>
            <option value="smk">Khusus SMK</option>
            <option value="man-ma">Khusus MAN/MA</option>
            <option value="smp-mts">Khusus SMP/MTs</option>
          </select>

          <div className="relative flex-1">
            <label htmlFor="compare-school-search" className="sr-only">
              Tambahkan sekolah untuk dibandingkan
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="compare-school-search"
                type="text"
                value={query}
                disabled={isFull}
                onFocus={() => setOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                }}
                placeholder={
                  isFull
                    ? `Maksimal ${MAX_COMPARE_SCHOOLS} sekolah sudah dipilih`
                    : "Cari & tambah dari 4.000 sekolah (nama, NPSN, kota)..."
                }
                className="h-9 w-full rounded-sm border border-border bg-surface pl-9 pr-8 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
              {searching ? (
                <Loader2
                  className="absolute right-2.5 h-3.5 w-3.5 animate-spin text-muted"
                  aria-hidden="true"
                />
              ) : null}
            </div>

            {open && !isFull ? (
              <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-sm border border-border bg-surface shadow-md divide-y divide-border">
                {candidates.length === 0 && !searching ? (
                  <div className="px-3 py-4 text-center text-xs text-muted">
                    Tidak ada sekolah cocok di kategori ini.
                  </div>
                ) : (
                  candidates.map((school) => (
                    <button
                      key={school.npsn}
                      type="button"
                      onClick={() => {
                        onAdd(school);
                        setQuery("");
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-hover cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-medium text-foreground">
                            {school.name}
                          </span>
                          <Badge variant="neutral">{school.level}</Badge>
                          {school.isSimulated ? (
                            <Badge variant="warning">Simulasi</Badge>
                          ) : null}
                        </div>
                        <span className="block truncate font-mono text-[11px] text-muted">
                          NPSN {school.npsn} · {school.city}, {school.province}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-accent">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatRank(school.nationalRank)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-muted">
            Preset:
          </span>
          {PRESETS.map((preset) => (
            <Button
              key={preset.category}
              variant={
                presetCategory === preset.category && selectedSchools.length === 3
                  ? "secondary"
                  : "outline"
              }
              size="sm"
              onClick={() => handleLoadPreset(preset.category)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
