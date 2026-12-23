"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PAGE_LIMIT_OPTIONS } from "@/lib/constants";
import type { PaginationMeta } from "@/types/school";

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

export function Pagination({
  pagination,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  const { page, limit, totalItems, totalPages, hasPrevPage, hasNextPage } =
    pagination;
  const [jumpInput, setJumpInput] = React.useState("");

  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  const pageNumbers: number[] = [];
  const maxVisible = 5;
  let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
  const endPage = Math.min(totalPages, startPage + maxVisible - 1);
  if (endPage - startPage + 1 < maxVisible) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }
  for (let p = startPage; p <= endPage; p += 1) {
    pageNumbers.push(p);
  }

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(jumpInput);
    if (Number.isFinite(target) && target >= 1 && target <= totalPages) {
      onPageChange(Math.floor(target));
      setJumpInput("");
    }
  };

  return (
    <div className="flex flex-col items-start justify-between gap-3 border-t border-border pt-4 lg:flex-row lg:items-center">
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-mono text-xs text-secondary tabular-nums">
          Menampilkan {startItem}–{endItem} dari{" "}
          {totalItems.toLocaleString("id-ID")} sekolah
        </p>

        {onLimitChange ? (
          <div className="flex items-center gap-1.5 text-xs text-secondary">
            <label htmlFor="page-size-select">Baris:</label>
            <select
              id="page-size-select"
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-7 rounded-sm border border-border bg-surface px-1.5 font-mono text-xs text-foreground focus:border-accent focus:outline-none cursor-pointer"
            >
              {PAGE_LIMIT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <nav
          aria-label="Navigasi halaman tabel"
          className="flex items-center gap-1"
        >
          <Button
            variant="outline"
            size="sm"
            disabled={!hasPrevPage}
            onClick={() => onPageChange(page - 1)}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Prev</span>
          </Button>

          {startPage > 1 ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(1)}
                className="min-w-8 px-2 font-mono tabular-nums"
              >
                1
              </Button>
              {startPage > 2 ? (
                <span className="px-1 font-mono text-xs text-muted">...</span>
              ) : null}
            </>
          ) : null}

          {pageNumbers.map((num) => (
            <Button
              key={num}
              variant={num === page ? "primary" : "outline"}
              size="sm"
              onClick={() => onPageChange(num)}
              aria-current={num === page ? "page" : undefined}
              className="min-w-8 px-2 font-mono tabular-nums"
            >
              {num}
            </Button>
          ))}

          {endPage < totalPages ? (
            <>
              {endPage < totalPages - 1 ? (
                <span className="px-1 font-mono text-xs text-muted">...</span>
              ) : null}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(totalPages)}
                className="min-w-8 px-2 font-mono tabular-nums"
              >
                {totalPages}
              </Button>
            </>
          ) : null}

          <Button
            variant="outline"
            size="sm"
            disabled={!hasNextPage}
            onClick={() => onPageChange(page + 1)}
            aria-label="Halaman berikutnya"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </nav>

        {totalPages > 5 ? (
          <form onSubmit={handleJump} className="flex items-center gap-1">
            <label htmlFor="jump-page-input" className="sr-only">
              Lompat ke halaman
            </label>
            <input
              id="jump-page-input"
              type="number"
              min={1}
              max={totalPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={`Hal 1-${totalPages}`}
              className="h-8 w-20 rounded-sm border border-border bg-surface px-2 font-mono text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <Button type="submit" variant="outline" size="sm">
              Ke
            </Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
