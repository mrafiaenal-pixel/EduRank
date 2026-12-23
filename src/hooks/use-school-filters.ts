"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DEFAULT_PAGE_LIMIT } from "@/lib/constants";
import { normalizeCategoryParam } from "@/lib/filters";
import { slugifyParam, unslugifyProvince } from "@/lib/utils";
import type {
  CategoryId,
  DataSourceFilter,
  SchoolFilterParams,
  SchoolsApiResponse,
  SchoolLevel,
  SchoolStatus,
  SortOption,
} from "@/types/school";

interface UseSchoolFiltersOptions {
  initialResponse: SchoolsApiResponse;
}

export function useSchoolFilters({ initialResponse }: UseSchoolFiltersOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const availableProvinces = initialResponse.availableProvinces;

  const filters = React.useMemo<SchoolFilterParams>(() => {
    const rawCat =
      searchParams.get("tab") ?? searchParams.get("category") ?? "menengah";
    const category: CategoryId = normalizeCategoryParam(rawCat);

    const rawProvince = searchParams.get("province") ?? "all";
    const province =
      rawProvince === "all"
        ? "all"
        : unslugifyProvince(rawProvince, availableProvinces);

    const rawStatus = searchParams.get("status") ?? "all";
    const status = (
      ["all", "negeri", "swasta"].includes(rawStatus) ? rawStatus : "all"
    ) as SchoolStatus | "all";

    const rawLevel = searchParams.get("level") ?? "all";
    const level = (
      ["all", "SMA", "SMK", "MA", "SMP", "MTs"].includes(rawLevel)
        ? rawLevel
        : "all"
    ) as SchoolLevel | "all";

    const rawAcc = searchParams.get("accreditation") ?? "all";
    const accreditation = (
      ["all", "A", "B", "C"].includes(rawAcc) ? rawAcc : "all"
    ) as "A" | "B" | "C" | "all";

    const rawSource = searchParams.get("dataSource") ?? "all";
    const dataSource = (
      ["all", "verified", "simulated"].includes(rawSource) ? rawSource : "all"
    ) as DataSourceFilter;

    const rawSort = searchParams.get("sort") ?? "rank-asc";
    const sort = (
      ["rank-asc", "score-desc", "ptn-desc", "name-asc"].includes(rawSort)
        ? rawSort
        : "rank-asc"
    ) as SortOption;

    const minRaw = searchParams.get("minScore");
    const maxRaw = searchParams.get("maxScore");
    const minScore =
      minRaw !== null && minRaw !== "" && !Number.isNaN(Number(minRaw))
        ? Number(minRaw)
        : null;
    const maxScore =
      maxRaw !== null && maxRaw !== "" && !Number.isNaN(Number(maxRaw))
        ? Number(maxRaw)
        : null;

    const pageRaw = Number(searchParams.get("page") ?? "1");
    const page =
      Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

    const limitRaw = Number(searchParams.get("limit") ?? String(DEFAULT_PAGE_LIMIT));
    const limit =
      Number.isFinite(limitRaw) && limitRaw >= 10 && limitRaw <= 100
        ? Math.floor(limitRaw)
        : DEFAULT_PAGE_LIMIT;

    return {
      category,
      q: searchParams.get("q") ?? "",
      province,
      status,
      level,
      accreditation,
      dataSource,
      minScore,
      maxScore,
      sort,
      page,
      limit,
    };
  }, [searchParams, availableProvinces]);

  const [response, setResponse] =
    React.useState<SchoolsApiResponse>(initialResponse);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const isFirstRender = React.useRef(true);

  const buildQueryString = React.useCallback(
    (next: SchoolFilterParams, forApi = false) => {
      const params = new URLSearchParams();
      if (next.category !== "menengah") {
        params.set(forApi ? "category" : "tab", next.category);
      } else if (forApi) {
        params.set("category", "menengah");
      }
      if (next.q.trim()) {
        params.set("q", next.q.trim());
      }
      if (next.province !== "all") {
        params.set("province", slugifyParam(next.province));
      }
      if (next.status !== "all") {
        params.set("status", next.status);
      }
      if (next.level !== "all") {
        params.set("level", next.level);
      }
      if (next.accreditation !== "all") {
        params.set("accreditation", next.accreditation);
      }
      if (next.dataSource !== "all") {
        params.set("dataSource", next.dataSource);
      }
      if (next.minScore !== null) {
        params.set("minScore", String(next.minScore));
      }
      if (next.maxScore !== null) {
        params.set("maxScore", String(next.maxScore));
      }
      if (next.sort !== "rank-asc") {
        params.set("sort", next.sort);
      }
      if (next.page > 1) {
        params.set("page", String(next.page));
      }
      if (forApi || next.limit !== DEFAULT_PAGE_LIMIT) {
        params.set("limit", String(next.limit));
      }
      return params.toString();
    },
    []
  );

  const updateFilters = React.useCallback(
    (patch: Partial<SchoolFilterParams>, resetPage = true) => {
      const next: SchoolFilterParams = {
        ...filters,
        ...patch,
        page: resetPage ? patch.page ?? 1 : patch.page ?? filters.page,
      };
      const qs = buildQueryString(next, false);
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, buildQueryString, router, pathname]
  );

  const resetFilters = React.useCallback(() => {
    const preservedCategory =
      filters.category !== "menengah" ? `?tab=${filters.category}` : "";
    router.replace(`${pathname}${preservedCategory}`, { scroll: false });
  }, [router, pathname, filters.category]);

  const fetchSchools = React.useCallback(
    async (targetFilters: SchoolFilterParams, signal?: AbortSignal) => {
      setIsLoading(true);
      setError(null);
      try {
        const qs = buildQueryString(targetFilters, true);
        const res = await fetch(`/api/schools${qs ? `?${qs}` : ""}`, {
          signal,
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(body?.error ?? `HTTP ${res.status}`);
        }
        const data = (await res.json()) as SchoolsApiResponse;
        setResponse(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar sekolah dari server."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [buildQueryString]
  );

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const controller = new AbortController();
    fetchSchools(filters, controller.signal);
    return () => controller.abort();
  }, [filters, fetchSchools]);

  const refetch = React.useCallback(() => {
    fetchSchools(filters);
  }, [fetchSchools, filters]);

  const hasActiveFilters = Boolean(
    filters.q.trim() ||
      filters.province !== "all" ||
      filters.status !== "all" ||
      filters.level !== "all" ||
      filters.accreditation !== "all" ||
      filters.dataSource !== "all" ||
      filters.minScore !== null ||
      filters.maxScore !== null ||
      filters.sort !== "rank-asc"
  );

  return {
    filters,
    response,
    isLoading,
    error,
    hasActiveFilters,
    updateFilters,
    resetFilters,
    refetch,
  };
}
