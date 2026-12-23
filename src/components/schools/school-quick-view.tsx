"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Plus, X } from "lucide-react";
import {
  AccreditationBadge,
  DataQualityBadge,
  SchoolStatusBadge,
} from "@/components/schools/school-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCompare } from "@/hooks/use-compare";
import { formatRank, formatScore, formatUtbkScore } from "@/lib/utils";
import type { School } from "@/types/school";

interface SchoolQuickViewProps {
  school: School | null;
  onClose: () => void;
}

function IndicatorBar({
  label,
  value,
  hint,
}: {
  label: string;
  value: number | null;
  hint?: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-secondary">{label}</span>
        <span className="font-mono font-semibold text-foreground tabular-nums">
          {value !== null ? `${value.toFixed(2)} / 100` : "Data tidak tersedia"}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-sm bg-subtle">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${value !== null ? Math.min(100, Math.max(0, value)) : 0}%` }}
        />
      </div>
      {hint ? <p className="text-[11px] text-muted">{hint}</p> : null}
    </div>
  );
}

export function SchoolQuickView({ school, onClose }: SchoolQuickViewProps) {
  const { isSelected, addSchool, removeSchool, isFull } = useCompare();
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!school) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [school, onClose]);

  if (!school) return null;

  const selected = isSelected(school.npsn);

  const handleCopyNpsn = async () => {
    try {
      await navigator.clipboard.writeText(school.npsn);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau cepat ${school.name}`}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-border bg-page shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="neutral">{school.level}</Badge>
              <SchoolStatusBadge status={school.status} />
              <AccreditationBadge accreditation={school.accreditation} />
              <DataQualityBadge
                quality={school.dataQuality}
                isSimulated={school.isSimulated}
              />
            </div>
            <h2 className="mt-2 text-lg font-bold tracking-tight text-foreground">
              {school.name}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-secondary">
              <span className="font-mono">NPSN {school.npsn}</span>
              <button
                type="button"
                onClick={handleCopyNpsn}
                className="inline-flex items-center gap-1 rounded-sm border border-border bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-foreground hover:bg-hover cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    Disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-2.5 w-2.5" aria-hidden="true" />
                    Salin
                  </>
                )}
              </button>
              <span>·</span>
              <span className="truncate">
                {school.city}, {school.province}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau cepat"
            className="rounded-sm border border-border bg-surface p-1.5 text-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="grid grid-cols-3 divide-x divide-border border border-border bg-surface">
            <div className="p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Rank {school.tier === "dasar" ? "SMP/MTs" : "Menengah"}
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-foreground tabular-nums">
                {formatRank(school.nationalRank)}
              </p>
            </div>
            <div className="p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Rank Provinsi
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-foreground tabular-nums">
                {formatRank(school.provinceRank)}
              </p>
            </div>
            <div className="p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Skor Utama
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-foreground tabular-nums">
                {formatScore(school.mainScore)}
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-sm border border-border bg-surface p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Komposisi Indikator
            </h3>
            <IndicatorBar
              label="Skor Akademik Ternormalisasi"
              value={school.normalizedAcademicScore}
              hint={
                school.rawUtbkScore !== null
                  ? `Dari arsip UTBK 2022: ${formatUtbkScore(school.rawUtbkScore)}`
                  : undefined
              }
            />
            {school.tier === "menengah" ? (
              <IndicatorBar
                label="Indeks Kesiapan PTN"
                value={school.ptnIndex}
              />
            ) : null}
            <IndicatorBar
              label="Skor Akreditasi Resmi"
              value={school.accreditationScore}
            />
          </div>

          <div className="rounded-sm border border-border bg-surface p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Ringkasan &amp; Sumber
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-secondary">
              {school.overview}
            </p>
            <p className="mt-2 font-mono text-[11px] text-muted">
              Sumber: {school.source} ({school.dataYear})
            </p>
          </div>

          {school.vocationalMajors && school.vocationalMajors.length > 0 ? (
            <div className="rounded-sm border border-border bg-surface p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Kompetensi Keahlian SMK
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {school.vocationalMajors.map((major) => (
                  <Badge key={major} variant="neutral">
                    {major}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 border-t border-border bg-surface px-5 py-3.5">
          <Button
            variant={selected ? "primary" : "outline"}
            size="sm"
            disabled={!selected && isFull}
            onClick={() =>
              selected ? removeSchool(school.npsn) : addSchool(school)
            }
          >
            {selected ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Dalam Perbandingan
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Bandingkan
              </>
            )}
          </Button>

          <Link
            href={`/sekolah/${school.npsn}`}
            onClick={onClose}
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            Buka Profil Lengkap
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
