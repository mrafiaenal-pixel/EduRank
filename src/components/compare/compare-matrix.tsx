"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import {
  AccreditationBadge,
  DataQualityBadge,
  SchoolStatusBadge,
} from "@/components/schools/school-status-badge";
import { Badge } from "@/components/ui/badge";
import { cn, formatRank, formatScore, formatUtbkScore } from "@/lib/utils";
import type { School, SchoolsApiResponse } from "@/types/school";

interface CompareMatrixProps {
  schools: School[];
  onlyDifferences?: boolean;
  onRemove: (npsn: string) => void;
  onReplace: (oldNpsn: string, nextSchool: School) => void;
}

export function CompareMatrix({
  schools,
  onlyDifferences = false,
  onRemove,
  onReplace,
}: CompareMatrixProps) {
  const [replaceOptions, setReplaceOptions] = React.useState<School[]>([]);
  const selectedSet = React.useMemo(
    () => new Set(schools.map((s) => s.npsn)),
    [schools]
  );

  // Load top replacement options matching the primary tier cleanly from API
  React.useEffect(() => {
    const primaryTier = schools[0]?.tier === "dasar" ? "smp-mts" : "menengah";
    fetch(`/api/schools?category=${primaryTier}&limit=25&page=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: SchoolsApiResponse | null) => {
        if (payload?.data) {
          setReplaceOptions(payload.data);
        }
      })
      .catch(() => {
        // Ignore network abort
      });
  }, [schools]);

  const validScores = schools
    .map((s) => s.mainScore)
    .filter((v): v is number => v !== null);
  const maxMainScore =
    validScores.length >= 2 ? Math.max(...validScores) : null;

  const validPtn = schools
    .map((s) => s.ptnIndex)
    .filter((v): v is number => v !== null);
  const maxPtnIndex = validPtn.length >= 2 ? Math.max(...validPtn) : null;

  const validRanks = schools
    .map((s) => s.nationalRank)
    .filter((v): v is number => v !== null);
  const bestNationalRank =
    validRanks.length >= 2 ? Math.min(...validRanks) : null;

  const validUtbk = schools
    .map((s) => s.rawUtbkScore)
    .filter((v): v is number => v !== null);
  const maxUtbk = validUtbk.length >= 2 ? Math.max(...validUtbk) : null;

  const allSameLevelStatus =
    schools.length > 1 &&
    schools.every(
      (s) => s.level === schools[0].level && s.status === schools[0].status
    );
  const allSameAccreditation =
    schools.length > 1 &&
    schools.every((s) => s.accreditation === schools[0].accreditation);
  const allSameLocation =
    schools.length > 1 &&
    schools.every(
      (s) => s.city === schools[0].city && s.province === schools[0].province
    );

  return (
    <div className="overflow-x-auto rounded-sm border border-border bg-surface">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-subtle/60">
            <th className="w-48 px-4 py-4 align-top text-xs font-semibold uppercase tracking-wider text-muted">
              Indikator Perbandingan
            </th>
            {schools.map((school) => (
              <th key={school.npsn} className="min-w-[210px] px-4 py-4 align-top">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/sekolah/${school.npsn}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold tracking-tight text-foreground hover:text-accent"
                    >
                      <span>{school.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                    <p className="mt-0.5 font-mono text-[11px] font-normal text-muted">
                      NPSN {school.npsn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(school.npsn)}
                    aria-label={`Hapus ${school.name}`}
                    className="rounded-sm p-1 text-muted hover:bg-surface hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3">
                  <label className="sr-only" htmlFor={`replace-${school.npsn}`}>
                    Ganti {school.name} dengan sekolah lain
                  </label>
                  <select
                    id={`replace-${school.npsn}`}
                    value={school.npsn}
                    onChange={(e) => {
                      const found = replaceOptions.find(
                        (s) => s.npsn === e.target.value
                      );
                      if (found) onReplace(school.npsn, found);
                    }}
                    className="h-8 w-full rounded-sm border border-border bg-surface px-2 text-xs font-normal text-secondary focus:border-accent focus:outline-none cursor-pointer"
                  >
                    <option value={school.npsn}>Ganti cepat sekolah...</option>
                    {replaceOptions
                      .filter((s) => !selectedSet.has(s.npsn))
                      .map((candidate) => (
                        <option key={candidate.npsn} value={candidate.npsn}>
                          {candidate.name} ({candidate.level})
                        </option>
                      ))}
                  </select>
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {!onlyDifferences || !allSameLevelStatus ? (
            <tr>
              <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
                Jenjang &amp; Status
              </th>
              {schools.map((school) => (
                <td key={school.npsn} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="neutral">{school.level}</Badge>
                    <SchoolStatusBadge status={school.status} />
                  </div>
                </td>
              ))}
            </tr>
          ) : null}

          {!onlyDifferences || !allSameLocation ? (
            <tr>
              <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
                Lokasi
              </th>
              {schools.map((school) => (
                <td key={school.npsn} className="px-4 py-3 text-xs text-foreground">
                  <span className="font-medium">{school.city}</span>
                  <span className="block text-secondary">{school.province}</span>
                </td>
              ))}
            </tr>
          ) : null}

          {!onlyDifferences || !allSameAccreditation ? (
            <tr>
              <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
                Akreditasi
              </th>
              {schools.map((school) => (
                <td key={school.npsn} className="px-4 py-3">
                  <AccreditationBadge accreditation={school.accreditation} />
                </td>
              ))}
            </tr>
          ) : null}

          <tr>
            <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
              Ranking Jenjang Nasional
            </th>
            {schools.map((school) => {
              const isBest =
                bestNationalRank !== null &&
                school.nationalRank === bestNationalRank;
              return (
                <td
                  key={school.npsn}
                  className={cn(
                    "px-4 py-3 font-mono text-sm tabular-nums",
                    isBest
                      ? "bg-accent-soft/50 font-bold text-foreground"
                      : "text-foreground"
                  )}
                >
                  {formatRank(school.nationalRank)}{" "}
                  <span className="font-sans text-[11px] font-normal text-muted">
                    ({school.tier === "dasar" ? "SMP/MTs" : "SMA/SMK/MA"})
                  </span>
                </td>
              );
            })}
          </tr>

          <tr>
            <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
              Ranking Provinsi
            </th>
            {schools.map((school) => (
              <td
                key={school.npsn}
                className="px-4 py-3 font-mono text-xs text-foreground tabular-nums"
              >
                {formatRank(school.provinceRank)}{" "}
                <span className="font-sans text-muted">({school.province})</span>
              </td>
            ))}
          </tr>

          <tr>
            <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
              Skor Utama (0–100)
            </th>
            {schools.map((school) => {
              const isBest =
                maxMainScore !== null && school.mainScore === maxMainScore;
              return (
                <td
                  key={school.npsn}
                  className={cn(
                    "px-4 py-3 font-mono text-sm tabular-nums",
                    isBest
                      ? "bg-accent-soft/50 font-bold text-foreground"
                      : "font-medium text-foreground"
                  )}
                >
                  {formatScore(school.mainScore)}
                </td>
              );
            })}
          </tr>

          <tr>
            <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
              Indeks PTN
            </th>
            {schools.map((school) => {
              const isBest =
                maxPtnIndex !== null && school.ptnIndex === maxPtnIndex;
              return (
                <td
                  key={school.npsn}
                  className={cn(
                    "px-4 py-3 font-mono text-xs tabular-nums",
                    isBest
                      ? "bg-accent-soft/50 font-semibold text-foreground"
                      : "text-foreground"
                  )}
                >
                  {school.ptnIndex !== null
                    ? school.ptnIndex.toFixed(1)
                    : "Data tidak tersedia"}
                </td>
              );
            })}
          </tr>

          <tr>
            <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
              Rerata UTBK (2022)
            </th>
            {schools.map((school) => {
              const isBest =
                maxUtbk !== null && school.rawUtbkScore === maxUtbk;
              return (
                <td
                  key={school.npsn}
                  className={cn(
                    "px-4 py-3 font-mono text-xs tabular-nums",
                    isBest
                      ? "bg-accent-soft/50 font-semibold text-foreground"
                      : "text-foreground"
                  )}
                >
                  {formatUtbkScore(school.rawUtbkScore)}
                </td>
              );
            })}
          </tr>

          <tr>
            <th scope="row" className="px-4 py-3 text-xs font-medium text-secondary">
              Klasifikasi &amp; Tahun Data
            </th>
            {schools.map((school) => (
              <td key={school.npsn} className="px-4 py-3">
                <div className="flex flex-col items-start gap-1">
                  <DataQualityBadge
                    quality={school.dataQuality}
                    isSimulated={school.isSimulated}
                  />
                  <span className="font-mono text-[11px] text-muted">
                    Referensi {school.dataYear}
                  </span>
                </div>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
