"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatRank } from "@/lib/utils";
import type { CategoryId, School, SchoolsApiResponse } from "@/types/school";

interface SearchBarProps {
  value: string;
  category: CategoryId;
  onDebouncedChange: (value: string) => void;
  isLoading?: boolean;
}

export function SearchBar({
  value,
  category,
  onDebouncedChange,
  isLoading = false,
}: SearchBarProps) {
  const [inputValue, setInputValue] = React.useState(value);
  const [prevExternalValue, setPrevExternalValue] = React.useState(value);
  const [focused, setFocused] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<School[]>([]);
  const containerRef = React.useRef<HTMLDivElement>(null);

  if (value !== prevExternalValue) {
    setPrevExternalValue(value);
    setInputValue(value);
  }

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue !== value) {
        onDebouncedChange(inputValue);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [inputValue, value, onDebouncedChange]);

  React.useEffect(() => {
    const q = inputValue.trim();
    if (!focused || q.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const qs = new URLSearchParams({
          category,
          q,
          limit: "6",
          page: "1",
        });
        const res = await fetch(`/api/schools?${qs.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const payload = (await res.json()) as SchoolsApiResponse;
          setSuggestions(payload.data);
        }
      } catch {
        // Ignore abort
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputValue, focused, category]);

  React.useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const showSuggestions =
    focused && inputValue.trim().length >= 2 && suggestions.length > 0;

  return (
    <div ref={containerRef} className="relative flex-1">
      <label htmlFor="school-directory-search" className="sr-only">
        Cari nama sekolah, NPSN, kota, kabupaten, atau provinsi
      </label>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
          aria-hidden="true"
        />
        <input
          id="school-directory-search"
          type="text"
          value={inputValue}
          onFocus={() => setFocused(true)}
          onChange={(e) => {
            const nextVal = e.target.value;
            setInputValue(nextVal);
            if (nextVal.trim().length < 2) {
              setSuggestions([]);
            }
          }}
          placeholder="Cari nama sekolah, NPSN, kota/kabupaten, atau provinsi..."
          className="h-9 w-full rounded-sm border border-border bg-surface pl-9 pr-16 text-sm text-foreground placeholder:text-muted transition-colors hover:border-foreground/30 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        <div className="absolute right-2.5 flex items-center gap-1.5">
          {isLoading ? (
            <Loader2
              className="h-3.5 w-3.5 animate-spin text-muted"
              aria-label="Memuat hasil"
            />
          ) : null}
          {inputValue ? (
            <button
              type="button"
              onClick={() => {
                setInputValue("");
                setSuggestions([]);
                onDebouncedChange("");
              }}
              aria-label="Hapus kata kunci pencarian"
              className="rounded-sm p-1 text-muted hover:bg-subtle hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {showSuggestions ? (
        <div
          role="listbox"
          aria-label="Saran pencarian sekolah"
          className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-sm border border-border bg-surface shadow-md divide-y divide-border"
        >
          {suggestions.map((school) => (
            <Link
              key={school.npsn}
              href={`/sekolah/${school.npsn}`}
              onClick={() => setFocused(false)}
              className="flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-hover"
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
              <span className="shrink-0 font-mono text-xs font-semibold text-secondary tabular-nums">
                {formatRank(school.categoryRank ?? school.nationalRank)}
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
