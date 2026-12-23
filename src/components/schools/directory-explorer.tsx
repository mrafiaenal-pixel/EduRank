"use client";

import * as React from "react";
import { Download, Eye, X } from "lucide-react";
import { CategoryTabs } from "@/components/schools/category-tabs";
import { FilterBar } from "@/components/schools/filter-bar";
import { SchoolQuickView } from "@/components/schools/school-quick-view";
import { SchoolTable } from "@/components/schools/school-table";
import { SearchBar } from "@/components/schools/search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useSchoolFilters } from "@/hooks/use-school-filters";
import { CATEGORIES } from "@/lib/constants";
import { cn, formatRank, formatScore } from "@/lib/utils";
import type {
  CategoryId,
  DataSourceFilter,
  School,
  SchoolsApiResponse,
} from "@/types/school";

interface DirectoryExplorerProps {
  initialResponse: SchoolsApiResponse;
  categoryCounts: Record<CategoryId, number>;
}

const DATA_SOURCE_PILLS: { id: DataSourceFilter; label: string }[] = [
  { id: "all", label: "Semua Data" },
  { id: "verified", label: "Terverifikasi (LTMPT / Kemendikdasmen)" },
  { id: "simulated", label: "Simulasi Skala 1000" },
];

export function DirectoryExplorer({
  initialResponse,
  categoryCounts,
}: DirectoryExplorerProps) {
  const {
    filters,
    response,
    isLoading,
    error,
    hasActiveFilters,
    updateFilters,
    resetFilters,
    refetch,
  } = useSchoolFilters({ initialResponse });

  const [quickViewSchool, setQuickViewSchool] = React.useState<School | null>(
    null
  );
  const [exporting, setExporting] = React.useState(false);

  const activeCategoryMeta = React.useMemo(
    () => CATEGORIES.find((c) => c.id === filters.category) ?? CATEGORIES[0],
    [filters.category]
  );

  const handleDebouncedSearch = React.useCallback(
    (q: string) => {
      updateFilters({ q });
    },
    [updateFilters]
  );

  const handleExportCsv = async () => {
    if (exporting || response.data.length === 0) return;
    setExporting(true);
    try {
      const headers = [
        "Rank_Kategori",
        "Rank_Jenjang_Nasional",
        "NPSN",
        "Nama_Sekolah",
        "Jenjang",
        "Status",
        "Kota_Kabupaten",
        "Provinsi",
        "Akreditasi",
        "Skor_Utama",
        "Indeks_PTN",
        "UTBK_2022",
        "Kualitas_Data",
        "Simulasi",
      ];

      const escapeCsv = (val: string | number | boolean | null) => {
        if (val === null || val === undefined) return "";
        const str = String(val);
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      };

      const rows = response.data.map((s) =>
        [
          s.categoryRank,
          s.nationalRank,
          s.npsn,
          s.name,
          s.level,
          s.status,
          s.city,
          s.province,
          s.accreditation,
          s.mainScore,
          s.ptnIndex,
          s.rawUtbkScore,
          s.dataQuality,
          s.isSimulated,
        ]
          .map(escapeCsv)
          .join(",")
      );

      const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `edurank-${filters.category}-hal-${response.pagination.page}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  // Active filter chips for instant 1-click clearing
  const activeChips: { key: string; label: string; onClear: () => void }[] = [];
  if (filters.q.trim()) {
    activeChips.push({
      key: "q",
      label: `Cari: "${filters.q.trim()}"`,
      onClear: () => updateFilters({ q: "" }),
    });
  }
  if (filters.province !== "all") {
    activeChips.push({
      key: "province",
      label: `Provinsi: ${filters.province}`,
      onClear: () => updateFilters({ province: "all" }),
    });
  }
  if (filters.status !== "all") {
    activeChips.push({
      key: "status",
      label: `Status: ${filters.status === "negeri" ? "Negeri" : "Swasta"}`,
      onClear: () => updateFilters({ status: "all" }),
    });
  }
  if (filters.level !== "all") {
    activeChips.push({
      key: "level",
      label: `Jenjang: ${filters.level}`,
      onClear: () => updateFilters({ level: "all" }),
    });
  }
  if (filters.accreditation !== "all") {
    activeChips.push({
      key: "acc",
      label: `Akreditasi: ${filters.accreditation}`,
      onClear: () => updateFilters({ accreditation: "all" }),
    });
  }
  if (filters.dataSource !== "all") {
    activeChips.push({
      key: "source",
      label:
        filters.dataSource === "verified"
          ? "Sumber: Terverifikasi"
          : "Sumber: Simulasi",
      onClear: () => updateFilters({ dataSource: "all" }),
    });
  }
  if (filters.minScore !== null || filters.maxScore !== null) {
    activeChips.push({
      key: "score",
      label: `Skor: ${filters.minScore ?? 0}–${filters.maxScore ?? 100}`,
      onClear: () => updateFilters({ minScore: null, maxScore: null }),
    });
  }

  return (
    <section
      aria-label="Direktori dan pemeringkatan sekolah"
      className="space-y-5"
    >
      <CategoryTabs
        activeCategory={filters.category}
        categoryCounts={categoryCounts}
        onSelectCategory={(category) => updateFilters({ category, level: "all" })}
      />

      {/* Category Header + Top 3 Live Podium */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {activeCategoryMeta.label}
              </h2>
              <Badge variant="accent">{activeCategoryMeta.tierLabel}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-secondary">
              {activeCategoryMeta.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted tabular-nums">
              {response.total.toLocaleString("id-ID")} entri cocok
              {response.summary.averageScore !== null
                ? ` · Rerata ${response.summary.averageScore.toFixed(2)}`
                : ""}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={exporting || response.data.length === 0}
              onClick={handleExportCsv}
              title="Unduh halaman saat ini sebagai CSV"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </Button>
          </div>
        </div>

        {/* Interactive Top 3 Podium Strip for current category/filters */}
        {response.summary.topThree.length > 0 ? (
          <div className="grid grid-cols-1 divide-y divide-border border border-border bg-surface md:grid-cols-3 md:divide-x md:divide-y-0">
            {response.summary.topThree.map((school, idx) => (
              <button
                key={school.npsn}
                type="button"
                onClick={() => setQuickViewSchool(school)}
                className="group flex items-start justify-between gap-3 p-3.5 text-left transition-colors hover:bg-hover/70 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-accent">
                      {formatRank(school.categoryRank ?? idx + 1)}
                    </span>
                    <Badge variant="neutral">{school.level}</Badge>
                    {school.isSimulated ? (
                      <Badge variant="warning">Simulasi</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold text-foreground group-hover:text-accent">
                    {school.name}
                  </p>
                  <p className="truncate text-[11px] text-secondary">
                    {school.city}, {school.province}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <span className="block font-mono text-sm font-bold text-foreground tabular-nums">
                    {formatScore(school.mainScore)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-muted group-hover:text-foreground">
                    <Eye className="h-2.5 w-2.5" aria-hidden="true" />
                    Pratinjau
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Search, Source Toggle & Filters */}
      <div className="space-y-3 rounded-sm border border-border bg-subtle/40 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchBar
            value={filters.q}
            category={filters.category}
            onDebouncedChange={handleDebouncedSearch}
            isLoading={isLoading}
          />

          <div
            role="group"
            aria-label="Filter sumber data"
            className="flex flex-wrap items-center gap-1.5"
          >
            {DATA_SOURCE_PILLS.map((pill) => {
              const active = filters.dataSource === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => updateFilters({ dataSource: pill.id })}
                  className={cn(
                    "rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "border-foreground bg-foreground text-page"
                      : "border-border bg-surface text-secondary hover:border-foreground/30 hover:text-foreground"
                  )}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        <FilterBar
          filters={filters}
          availableProvinces={response.availableProvinces}
          hasActiveFilters={hasActiveFilters}
          onUpdate={(patch) => updateFilters(patch)}
          onReset={resetFilters}
        />

        {activeChips.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
            <span className="mr-1 text-[11px] font-medium text-muted">
              Filter aktif:
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 text-xs text-foreground transition-colors hover:border-foreground/40 cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-muted" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="ml-1 text-xs font-medium text-accent hover:underline cursor-pointer"
            >
              Hapus semua
            </button>
          </div>
        ) : null}
      </div>

      <SchoolTable
        schools={response.data}
        category={filters.category}
        sort={filters.sort}
        isLoading={isLoading}
        error={error}
        onSortChange={(sort) => updateFilters({ sort })}
        onQuickView={(school) => setQuickViewSchool(school)}
        onResetFilters={resetFilters}
        onRetry={refetch}
      />

      {!error && response.pagination.totalItems > 0 ? (
        <Pagination
          pagination={response.pagination}
          onPageChange={(page) => updateFilters({ page }, false)}
          onLimitChange={(limit) => updateFilters({ limit, page: 1 })}
        />
      ) : null}

      <SchoolQuickView
        school={quickViewSchool}
        onClose={() => setQuickViewSchool(null)}
      />
    </section>
  );
}
