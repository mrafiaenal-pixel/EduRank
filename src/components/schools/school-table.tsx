"use client";

import * as React from "react";
import Link from "next/link";
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  Eye,
  Plus,
} from "lucide-react";
import { RankingBadge } from "@/components/schools/ranking-badge";
import { SchoolRow } from "@/components/schools/school-row";
import {
  AccreditationBadge,
  SchoolStatusBadge,
} from "@/components/schools/school-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompare } from "@/hooks/use-compare";
import { cn, formatRank, formatScore } from "@/lib/utils";
import type { CategoryId, School, SortOption } from "@/types/school";

const features = tableFeatures({});
const helper = createColumnHelper<typeof features, School>();

interface SchoolTableProps {
  schools: School[];
  category: CategoryId;
  sort: SortOption;
  isLoading: boolean;
  error: string | null;
  onSortChange: (sort: SortOption) => void;
  onQuickView: (school: School) => void;
  onResetFilters: () => void;
  onRetry: () => void;
}

export function SchoolTable({
  schools,
  category,
  sort,
  isLoading,
  error,
  onSortChange,
  onQuickView,
  onResetFilters,
  onRetry,
}: SchoolTableProps) {
  const { isSelected, addSchool, removeSchool, isFull } = useCompare();
  const [compareNotice, setCompareNotice] = React.useState<string | null>(null);

  const handleToggleCompare = React.useCallback(
    (school: School) => {
      if (isSelected(school.npsn)) {
        removeSchool(school.npsn);
        setCompareNotice(null);
        return;
      }
      const res = addSchool(school);
      if (!res.ok && res.reason) {
        setCompareNotice(res.reason);
      } else {
        setCompareNotice(null);
      }
    },
    [isSelected, removeSchool, addSchool]
  );

  const columns = React.useMemo(
    () =>
      helper.columns([
        helper.display({
          id: "rank",
          header: () => (
            <button
              type="button"
              onClick={() => onSortChange("rank-asc")}
              className="inline-flex items-center gap-1 font-medium hover:text-foreground cursor-pointer"
            >
              <span>Rank</span>
              {sort === "rank-asc" ? (
                <ArrowUp className="h-3 w-3 text-foreground" aria-hidden="true" />
              ) : (
                <ArrowUpDown className="h-3 w-3 text-muted" aria-hidden="true" />
              )}
            </button>
          ),
          cell: (info) => {
            const school = info.row.original;
            const displayRank = school.categoryRank ?? school.nationalRank;
            const secondary =
              category !== "menengah" && school.nationalRank
                ? `${school.tier === "dasar" ? "SMP" : "Men"} ${formatRank(school.nationalRank)}`
                : school.provinceRank
                  ? `Prov ${formatRank(school.provinceRank)}`
                  : undefined;
            return <RankingBadge rank={displayRank} secondaryLabel={secondary} />;
          },
        }),
        helper.accessor("name", {
          header: () => (
            <button
              type="button"
              onClick={() => onSortChange("name-asc")}
              className="inline-flex items-center gap-1 font-medium hover:text-foreground cursor-pointer"
            >
              <span>Sekolah</span>
              {sort === "name-asc" ? (
                <ArrowUp className="h-3 w-3 text-foreground" aria-hidden="true" />
              ) : (
                <ArrowUpDown className="h-3 w-3 text-muted" aria-hidden="true" />
              )}
            </button>
          ),
          cell: (info) => {
            const school = info.row.original;
            return (
              <div className="min-w-[220px]">
                <Link
                  href={`/sekolah/${school.npsn}`}
                  className="font-semibold tracking-tight text-foreground hover:text-accent hover:underline"
                >
                  {school.name}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant="neutral">{school.level}</Badge>
                  <SchoolStatusBadge status={school.status} />
                  {school.isSimulated ? (
                    <Badge variant="warning">Simulasi</Badge>
                  ) : null}
                </div>
              </div>
            );
          },
        }),
        helper.display({
          id: "location",
          header: () => <span>Lokasi</span>,
          cell: (info) => {
            const school = info.row.original;
            return (
              <div className="min-w-[150px] text-xs">
                <p className="font-medium text-foreground">{school.city}</p>
                <p className="text-secondary">{school.province}</p>
              </div>
            );
          },
        }),
        helper.accessor("npsn", {
          header: () => <span>NPSN</span>,
          cell: (info) => (
            <span className="font-mono text-xs text-secondary tabular-nums">
              {info.getValue()}
            </span>
          ),
        }),
        helper.accessor("mainScore", {
          header: () => (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onSortChange("score-desc")}
                className="inline-flex items-center gap-1 font-medium hover:text-foreground cursor-pointer"
              >
                <span>Skor</span>
                {sort === "score-desc" ? (
                  <ArrowDown
                    className="h-3 w-3 text-foreground"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowUpDown
                    className="h-3 w-3 text-muted"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          ),
          cell: (info) => {
            const val = info.getValue();
            const school = info.row.original;
            return (
              <div className="text-right">
                {val !== null ? (
                  <>
                    <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                      {formatScore(val)}
                    </span>
                    {school.rawUtbkScore !== null ? (
                      <span className="block font-mono text-[10px] text-muted tabular-nums">
                        UTBK {school.rawUtbkScore.toFixed(1)}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="text-xs text-muted">Data tidak tersedia</span>
                )}
              </div>
            );
          },
        }),
        helper.accessor("ptnIndex", {
          header: () => (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onSortChange("ptn-desc")}
                className="inline-flex items-center gap-1 font-medium hover:text-foreground cursor-pointer"
              >
                <span>Indeks PTN</span>
                {sort === "ptn-desc" ? (
                  <ArrowDown
                    className="h-3 w-3 text-foreground"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowUpDown
                    className="h-3 w-3 text-muted"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          ),
          cell: (info) => {
            const val = info.getValue();
            return (
              <div className="text-right">
                {val !== null ? (
                  <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                    {val.toFixed(1)}
                  </span>
                ) : (
                  <span className="text-xs text-muted">
                    {info.row.original.tier === "dasar"
                      ? "N/A (SMP/MTs)"
                      : "Data tidak tersedia"}
                  </span>
                )}
              </div>
            );
          },
        }),
        helper.accessor("accreditation", {
          header: () => <div className="text-center">Akreditasi</div>,
          cell: (info) => (
            <div className="flex justify-center">
              <AccreditationBadge accreditation={info.getValue()} />
            </div>
          ),
        }),
        helper.display({
          id: "actions",
          header: () => <div className="text-right">Aksi</div>,
          cell: (info) => {
            const school = info.row.original;
            const compared = isSelected(school.npsn);
            return (
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onQuickView(school)}
                  aria-label={`Pratinjau ${school.name}`}
                  title="Pratinjau cepat"
                  className="h-7 w-7 border border-border"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant={compared ? "primary" : "outline"}
                  size="sm"
                  disabled={!compared && isFull}
                  onClick={() => handleToggleCompare(school)}
                  aria-label={
                    compared
                      ? `Hapus ${school.name} dari perbandingan`
                      : `Tambahkan ${school.name} ke perbandingan`
                  }
                  className="h-7 px-2 text-xs"
                >
                  {compared ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Dipilih</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>Bandingkan</span>
                    </>
                  )}
                </Button>
                <Link
                  href={`/sekolah/${school.npsn}`}
                  aria-label={`Lihat detail ${school.name}`}
                  className="inline-flex h-7 items-center gap-1 rounded-sm border border-border bg-subtle px-2 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-hover"
                >
                  <span>Detail</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            );
          },
        }),
      ]),
    [
      category,
      sort,
      onSortChange,
      onQuickView,
      isSelected,
      isFull,
      handleToggleCompare,
    ]
  );

  const table = useTable({
    features,
    data: schools,
    columns,
  });

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (isLoading && schools.length === 0) {
    return (
      <div className="overflow-hidden rounded-sm border border-border bg-surface">
        <div className="divide-y divide-border">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 px-4 py-3.5">
              <Skeleton className="h-6 w-12" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="hidden h-4 w-28 sm:block" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!isLoading && schools.length === 0) {
    return (
      <EmptyState
        title="Tidak ada sekolah yang sesuai filter"
        description="Coba ubah kata kunci pencarian, provinsi, jenjang, atau rentang skor untuk melihat daftar sekolah lainnya."
        actionLabel="Reset semua filter"
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className="space-y-2">
      {compareNotice ? (
        <div
          role="status"
          className="flex items-center justify-between rounded-sm border border-warning/40 bg-warning-soft px-3 py-2 text-xs text-warning"
        >
          <span>{compareNotice}</span>
          <button
            type="button"
            onClick={() => setCompareNotice(null)}
            className="underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {/* Mobile structured list */}
      <div
        className={cn(
          "overflow-hidden rounded-sm border border-border bg-surface md:hidden",
          isLoading && "opacity-65 transition-opacity"
        )}
      >
        {schools.map((school) => (
          <SchoolRow
            key={school.id}
            school={school}
            isCompared={isSelected(school.npsn)}
            compareDisabled={isFull}
            onToggleCompare={handleToggleCompare}
            onQuickView={onQuickView}
          />
        ))}
      </div>

      {/* Desktop data table */}
      <div
        className={cn(
          "hidden overflow-x-auto rounded-sm border border-border bg-surface md:block",
          isLoading && "opacity-65 transition-opacity"
        )}
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-border bg-subtle/90 text-[11px] font-semibold uppercase tracking-wider text-secondary backdrop-blur-xs">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 whitespace-nowrap">
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-hover/80"
              >
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 align-middle">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
