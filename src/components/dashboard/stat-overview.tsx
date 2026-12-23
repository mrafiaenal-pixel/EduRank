import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatScore } from "@/lib/utils";
import type { School } from "@/types/school";

interface StatOverviewProps {
  topNationalSchool: School | null;
  topJuniorSchool: School | null;
  mostRepresentedProvince: {
    province: string;
    count: number;
  } | null;
}

export function StatOverview({
  topNationalSchool,
  topJuniorSchool,
  mostRepresentedProvince,
}: StatOverviewProps) {
  return (
    <section aria-label="Ringkasan pemeringkatan nasional" className="py-6">
      <div className="grid grid-cols-1 divide-y divide-border border border-border bg-surface md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Top SMA / SMK / MA
            </span>
            <span className="font-mono text-[11px] font-semibold text-foreground">
              #1 Menengah Atas
            </span>
          </div>
          {topNationalSchool ? (
            <>
              <Link
                href={`/sekolah/${topNationalSchool.npsn}`}
                className="mt-2 inline-flex items-center gap-1 text-base font-semibold tracking-tight text-foreground hover:text-accent"
              >
                <span>{topNationalSchool.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <p className="mt-1 text-xs text-secondary">
                Skor {formatScore(topNationalSchool.mainScore)} ·{" "}
                {topNationalSchool.city}, {topNationalSchool.province}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Data tidak tersedia</p>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Top SMP / MTs (Terpisah)
            </span>
            <span className="font-mono text-[11px] font-semibold text-foreground">
              #1 Jenjang Dasar
            </span>
          </div>
          {topJuniorSchool ? (
            <>
              <Link
                href={`/sekolah/${topJuniorSchool.npsn}`}
                className="mt-2 inline-flex items-center gap-1 text-base font-semibold tracking-tight text-foreground hover:text-accent"
              >
                <span>{topJuniorSchool.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <p className="mt-1 text-xs text-secondary">
                Skor {formatScore(topJuniorSchool.mainScore)} ·{" "}
                {topJuniorSchool.city}, {topJuniorSchool.province}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Data tidak tersedia</p>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Most Represented Province
            </span>
            <span className="font-mono text-[11px] text-muted">
              Skala 4.000
            </span>
          </div>
          {mostRepresentedProvince ? (
            <>
              <Link
                href="/sebaran"
                className="mt-2 inline-flex items-center gap-1 text-base font-semibold tracking-tight text-foreground hover:text-accent"
              >
                <span>{mostRepresentedProvince.province}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <p className="mt-1 font-mono text-xs text-secondary tabular-nums">
                {mostRepresentedProvince.count} sekolah tercakup dalam direktori
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Data tidak tersedia</p>
          )}
        </div>
      </div>
    </section>
  );
}
