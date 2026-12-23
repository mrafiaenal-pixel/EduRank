"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Eye, Plus } from "lucide-react";
import { RankingBadge } from "@/components/schools/ranking-badge";
import {
  AccreditationBadge,
  SchoolStatusBadge,
} from "@/components/schools/school-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatRank, formatScore } from "@/lib/utils";
import type { School } from "@/types/school";

interface SchoolRowProps {
  school: School;
  isCompared: boolean;
  compareDisabled: boolean;
  onToggleCompare: (school: School) => void;
  onQuickView: (school: School) => void;
}

export function SchoolRow({
  school,
  isCompared,
  compareDisabled,
  onToggleCompare,
  onQuickView,
}: SchoolRowProps) {
  const displayRank = school.categoryRank ?? school.nationalRank;

  return (
    <article className="border-b border-border bg-surface p-4 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <RankingBadge
            rank={displayRank}
            secondaryLabel={
              school.provinceRank
                ? `Prov ${formatRank(school.provinceRank)}`
                : undefined
            }
          />
          <div className="min-w-0">
            <Link
              href={`/sekolah/${school.npsn}`}
              className="block text-sm font-semibold tracking-tight text-foreground hover:text-accent"
            >
              {school.name}
            </Link>
            <p className="mt-0.5 text-xs text-secondary">
              {school.city}, {school.province}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge variant="neutral">{school.level}</Badge>
              <SchoolStatusBadge status={school.status} />
              <AccreditationBadge accreditation={school.accreditation} />
              {school.isSimulated ? (
                <Badge variant="warning">Simulasi</Badge>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-muted">
            NPSN
          </span>
          <span className="font-mono text-foreground tabular-nums">
            {school.npsn}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-muted">
            Skor Utama
          </span>
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {school.mainScore !== null ? formatScore(school.mainScore) : "N/A"}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-muted">
            Indeks PTN
          </span>
          <span className="font-mono text-foreground tabular-nums">
            {school.ptnIndex !== null ? school.ptnIndex.toFixed(1) : "N/A"}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onQuickView(school)}
          aria-label={`Pratinjau ${school.name}`}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Pratinjau
        </Button>
        <Button
          variant={isCompared ? "primary" : "outline"}
          size="sm"
          disabled={!isCompared && compareDisabled}
          onClick={() => onToggleCompare(school)}
        >
          {isCompared ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Dipilih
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
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Detail
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
