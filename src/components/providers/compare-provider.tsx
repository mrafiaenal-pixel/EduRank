"use client";

import * as React from "react";
import { MAX_COMPARE_SCHOOLS } from "@/lib/constants";
import type { School } from "@/types/school";

const STORAGE_KEY = "edurank_compare_npsn_v1";
const COMPARE_EVENT = "edurank-compare-change";

interface CompareContextValue {
  selectedSchools: School[];
  isHydrating: boolean;
  addSchool: (school: School) => { ok: boolean; reason?: string };
  removeSchool: (npsn: string) => void;
  replaceSchool: (oldNpsn: string, nextSchool: School) => void;
  setSchools: (schools: School[]) => void;
  hydrateByNpsnList: (npsnList: string[]) => Promise<void>;
  clearSchools: () => void;
  isSelected: (npsn: string) => boolean;
  isFull: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const CompareContext = React.createContext<CompareContextValue | null>(null);

function readStoredNpsnRaw(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function writeStoredNpsn(list: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(list.slice(0, MAX_COMPARE_SCHOOLS))
    );
    window.dispatchEvent(new Event(COMPARE_EVENT));
  } catch {
    // Ignore storage failures
  }
}

function subscribeCompareStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(COMPARE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(COMPARE_EVENT, callback);
  };
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const rawStored = React.useSyncExternalStore(
    subscribeCompareStorage,
    readStoredNpsnRaw,
    () => "[]"
  );

  const selectedNpsn = React.useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(rawStored);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((x): x is string => typeof x === "string")
          .slice(0, MAX_COMPARE_SCHOOLS);
      }
      return [];
    } catch {
      return [];
    }
  }, [rawStored]);

  const [schoolCache, setSchoolCache] = React.useState<Record<string, School>>(
    {}
  );
  const [isHydrating, setIsHydrating] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  // Fetch any NPSNs in storage not yet cached in memory
  React.useEffect(() => {
    const missing = selectedNpsn.filter((code) => !schoolCache[code]);
    if (missing.length === 0) return;

    const controller = new AbortController();
    fetch(`/api/schools?npsnList=${encodeURIComponent(missing.join(","))}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { data?: School[] } | null) => {
        if (!payload?.data) return;
        setSchoolCache((prev) => {
          const next = { ...prev };
          for (const s of payload.data ?? []) {
            next[s.npsn] = s;
          }
          return next;
        });
      })
      .catch(() => {
        // Ignore abort
      });

    return () => controller.abort();
  }, [selectedNpsn, schoolCache]);

  const selectedSchools = React.useMemo(() => {
    return selectedNpsn
      .map((npsn) => schoolCache[npsn])
      .filter((s): s is School => Boolean(s));
  }, [selectedNpsn, schoolCache]);

  const addSchool = React.useCallback(
    (school: School): { ok: boolean; reason?: string } => {
      if (selectedNpsn.includes(school.npsn)) {
        return { ok: true };
      }
      if (selectedNpsn.length >= MAX_COMPARE_SCHOOLS) {
        return {
          ok: false,
          reason: `Maksimal ${MAX_COMPARE_SCHOOLS} sekolah dapat dibandingkan bersamaan.`,
        };
      }
      setSchoolCache((prev) => ({ ...prev, [school.npsn]: school }));
      writeStoredNpsn([...selectedNpsn, school.npsn]);
      setDrawerOpen(true);
      return { ok: true };
    },
    [selectedNpsn]
  );

  const removeSchool = React.useCallback(
    (npsn: string) => {
      writeStoredNpsn(selectedNpsn.filter((item) => item !== npsn));
    },
    [selectedNpsn]
  );

  const replaceSchool = React.useCallback(
    (oldNpsn: string, nextSchool: School) => {
      if (selectedNpsn.includes(nextSchool.npsn)) return;
      setSchoolCache((prev) => ({ ...prev, [nextSchool.npsn]: nextSchool }));
      writeStoredNpsn(
        selectedNpsn.map((item) => (item === oldNpsn ? nextSchool.npsn : item))
      );
    },
    [selectedNpsn]
  );

  const setSchools = React.useCallback((schools: School[]) => {
    const unique = schools
      .filter(
        (s, idx, arr) => arr.findIndex((x) => x.npsn === s.npsn) === idx
      )
      .slice(0, MAX_COMPARE_SCHOOLS);

    setSchoolCache((prev) => {
      const next = { ...prev };
      for (const s of unique) {
        next[s.npsn] = s;
      }
      return next;
    });
    writeStoredNpsn(unique.map((s) => s.npsn));
  }, []);

  const hydrateByNpsnList = React.useCallback(async (npsnList: string[]) => {
    const clean = Array.from(new Set(npsnList.map((s) => s.trim())))
      .filter(Boolean)
      .slice(0, MAX_COMPARE_SCHOOLS);

    if (clean.length === 0) return;

    setIsHydrating(true);
    try {
      const res = await fetch(
        `/api/schools?npsnList=${encodeURIComponent(clean.join(","))}`
      );
      if (res.ok) {
        const payload = (await res.json()) as { data?: School[] };
        const matched = payload.data ?? [];
        if (matched.length > 0) {
          setSchoolCache((prev) => {
            const next = { ...prev };
            for (const s of matched) {
              next[s.npsn] = s;
            }
            return next;
          });
          writeStoredNpsn(matched.map((s) => s.npsn));
        }
      }
    } finally {
      setIsHydrating(false);
    }
  }, []);

  const clearSchools = React.useCallback(() => {
    writeStoredNpsn([]);
  }, []);

  const isSelected = React.useCallback(
    (npsn: string) => selectedNpsn.includes(npsn),
    [selectedNpsn]
  );

  const value = React.useMemo<CompareContextValue>(
    () => ({
      selectedSchools,
      isHydrating,
      addSchool,
      removeSchool,
      replaceSchool,
      setSchools,
      hydrateByNpsnList,
      clearSchools,
      isSelected,
      isFull: selectedNpsn.length >= MAX_COMPARE_SCHOOLS,
      drawerOpen,
      setDrawerOpen,
    }),
    [
      selectedSchools,
      isHydrating,
      addSchool,
      removeSchool,
      replaceSchool,
      setSchools,
      hydrateByNpsnList,
      clearSchools,
      isSelected,
      selectedNpsn.length,
      drawerOpen,
    ]
  );

  return (
    <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
  );
}

export function useCompareContext(): CompareContextValue {
  const ctx = React.useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompareContext must be used inside CompareProvider");
  }
  return ctx;
}
