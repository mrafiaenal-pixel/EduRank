import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { DataQuality, SchoolStatus } from "@/types/school";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatScore(value: number | null, digits = 2): string {
  if (value === null || Number.isNaN(value)) {
    return "Data tidak tersedia";
  }
  return value.toFixed(digits);
}

export function formatUtbkScore(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "Data tidak tersedia";
  }
  return value.toFixed(3);
}

export function formatRank(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "—";
  }
  return `#${value.toLocaleString("id-ID")}`;
}

export function formatStatusLabel(status: SchoolStatus): string {
  return status === "negeri" ? "Negeri" : "Swasta";
}

export function formatDataQualityLabel(quality: DataQuality): string {
  switch (quality) {
    case "official":
      return "Official Data";
    case "historical":
      return "Historical Data";
    case "estimated":
      return "Estimated Data";
    case "unavailable":
      return "Unavailable Data";
  }
}

export function formatDataQualityIndonesian(quality: DataQuality): string {
  switch (quality) {
    case "official":
      return "Data Resmi";
    case "historical":
      return "Data Historis";
    case "estimated":
      return "Data Estimasi";
    case "unavailable":
      return "Data Tidak Tersedia";
  }
}

export function slugifyParam(value: string): string {
  return value.trim().replace(/\s+/g, "-");
}

export function unslugifyProvince(slug: string, provinces: string[]): string {
  if (!slug || slug === "all") return "all";
  const normalized = slug.toLowerCase().replace(/-/g, " ");
  const matched = provinces.find(
    (prov) => prov.toLowerCase() === normalized || slugifyParam(prov).toLowerCase() === slug.toLowerCase()
  );
  return matched ?? slug.replace(/-/g, " ");
}
