"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  ACCREDITATION_OPTIONS,
  CATEGORIES,
  SORT_OPTIONS,
} from "@/lib/constants";
import type {
  SchoolFilterParams,
  SchoolLevel,
  SchoolStatus,
  SortOption,
} from "@/types/school";

interface FilterBarProps {
  filters: SchoolFilterParams;
  availableProvinces: string[];
  hasActiveFilters: boolean;
  onUpdate: (patch: Partial<SchoolFilterParams>) => void;
  onReset: () => void;
}

const SCORE_RANGE_OPTIONS = [
  { value: "all", label: "Semua Skor" },
  { value: "80-100", label: "Skor 80 – 100" },
  { value: "65-79.99", label: "Skor 65 – 79,9" },
  { value: "50-64.99", label: "Skor 50 – 64,9" },
  { value: "0-49.99", label: "Skor < 50" },
];

export function FilterBar({
  filters,
  availableProvinces,
  hasActiveFilters,
  onUpdate,
  onReset,
}: FilterBarProps) {
  const activeCatDef = CATEGORIES.find((c) => c.id === filters.category);
  const allowedLevels = activeCatDef?.levels ?? ["SMA", "SMK", "MA"];

  const currentScoreRange =
    filters.minScore === 80 && filters.maxScore === 100
      ? "80-100"
      : filters.minScore === 65 && filters.maxScore === 79.99
        ? "65-79.99"
        : filters.minScore === 50 && filters.maxScore === 64.99
          ? "50-64.99"
          : filters.minScore === 0 && filters.maxScore === 49.99
            ? "0-49.99"
            : "all";

  const handleScoreRangeChange = (val: string) => {
    if (val === "all") {
      onUpdate({ minScore: null, maxScore: null });
      return;
    }
    const [minStr, maxStr] = val.split("-");
    onUpdate({
      minScore: Number(minStr),
      maxScore: Number(maxStr),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <Select
        label="Provinsi"
        value={filters.province}
        onChange={(e) => onUpdate({ province: e.target.value })}
        options={[
          { value: "all", label: "Semua Provinsi (38)" },
          ...availableProvinces.map((p) => ({ value: p, label: p })),
        ]}
      />

      <Select
        label="Status"
        value={filters.status}
        onChange={(e) =>
          onUpdate({ status: e.target.value as SchoolStatus | "all" })
        }
        options={[
          { value: "all", label: "Semua Status" },
          { value: "negeri", label: "Negeri" },
          { value: "swasta", label: "Swasta" },
        ]}
      />

      <Select
        label="Jenjang"
        value={filters.level}
        disabled={allowedLevels.length === 1}
        onChange={(e) =>
          onUpdate({ level: e.target.value as SchoolLevel | "all" })
        }
        options={[
          {
            value: "all",
            label:
              allowedLevels.length === 1
                ? `Khusus ${allowedLevels[0]}`
                : "Semua di Kategori",
          },
          ...allowedLevels.map((lvl) => ({ value: lvl, label: lvl })),
        ]}
      />

      <Select
        label="Akreditasi"
        value={filters.accreditation}
        onChange={(e) =>
          onUpdate({
            accreditation: e.target.value as "A" | "B" | "C" | "all",
          })
        }
        options={[
          { value: "all", label: "Semua Akreditasi" },
          ...ACCREDITATION_OPTIONS.map((acc) => ({
            value: acc,
            label: `Akreditasi ${acc}`,
          })),
        ]}
      />

      <Select
        label="Rentang Skor"
        value={currentScoreRange}
        onChange={(e) => handleScoreRangeChange(e.target.value)}
        options={SCORE_RANGE_OPTIONS}
      />

      <div className="flex items-end gap-2">
        <Select
          label="Urutkan"
          wrapperClassName="flex-1"
          value={filters.sort}
          onChange={(e) => onUpdate({ sort: e.target.value as SortOption })}
          options={SORT_OPTIONS}
        />
        {hasActiveFilters ? (
          <Button
            variant="outline"
            size="icon"
            onClick={onReset}
            title="Reset seluruh filter"
            aria-label="Reset seluruh filter"
            className="shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
