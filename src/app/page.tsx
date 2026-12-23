import { Suspense } from "react";
import { StatOverview } from "@/components/dashboard/stat-overview";
import { PageContainer } from "@/components/layout/page-container";
import { DirectoryExplorer } from "@/components/schools/directory-explorer";
import { Skeleton } from "@/components/ui/skeleton";
import { AVAILABLE_PROVINCES, RANKED_SCHOOLS } from "@/data/schools";
import { filterAndPaginateSchools, parseSchoolFilters } from "@/lib/filters";
import { computeStats } from "@/lib/statistics";
import type { SchoolsApiResponse } from "@/types/school";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const filters = parseSchoolFilters(resolvedParams, AVAILABLE_PROVINCES);
  const { items, filteredTotal, pagination, allFiltered } =
    filterAndPaginateSchools(RANKED_SCHOOLS, filters);
  const stats = computeStats(RANKED_SCHOOLS);

  const rankedFiltered = allFiltered.filter((s) => s.mainScore !== null);
  const topFilteredSchool = rankedFiltered[0] ?? null;
  const highestFilteredScore =
    rankedFiltered.length > 0
      ? Math.max(...rankedFiltered.map((s) => s.mainScore ?? 0))
      : null;
  const averageFilteredScore =
    rankedFiltered.length > 0
      ? Number(
          (
            rankedFiltered.reduce((sum, s) => sum + (s.mainScore ?? 0), 0) /
            rankedFiltered.length
          ).toFixed(2)
        )
      : null;

  const initialResponse: SchoolsApiResponse = {
    data: items,
    pagination,
    total: filteredTotal,
    filters,
    availableProvinces: AVAILABLE_PROVINCES,
    summary: {
      topSchool: topFilteredSchool,
      topThree: rankedFiltered.slice(0, 3),
      highestScore: highestFilteredScore,
      averageScore: averageFilteredScore,
      mostRepresentedProvince: stats.mostRepresentedProvince,
    },
  };

  return (
    <PageContainer className="py-8 sm:py-10">
      {/* Editorial Hero */}
      <section className="border-b border-border pb-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              Indonesia Schools Index &amp; Directory · 1.000 per Jenjang
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.1]">
              Discover Indonesia&apos;s Best Schools.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-secondary sm:text-base">
              Direktori dan pemeringkatan 1.000 sekolah untuk masing-masing
              jenjang (SMA, SMK, MAN/MA, serta SMP/MTs yang dipisahkan dari
              jenjang menengah atas) secara transparan dan interaktif.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-4 lg:col-span-5 lg:border-t-0 lg:pt-0">
            <div className="border-l border-border pl-3">
              <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {stats.totalSchools.toLocaleString("id-ID")}
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted">
                Total Sekolah
              </p>
            </div>
            <div className="border-l border-border pl-3">
              <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                1.000
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted">
                Per Kategori
              </p>
            </div>
            <div className="border-l border-border pl-3">
              <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {stats.totalProvinces}
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted">
                Provinsi
              </p>
            </div>
            <div className="border-l border-border pl-3">
              <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {stats.referenceYear}
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted">
                Ref. Data
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ranking Overview */}
      <StatOverview
        topNationalSchool={stats.topNationalSchool}
        topJuniorSchool={stats.topJuniorSchool}
        mostRepresentedProvince={stats.mostRepresentedProvince}
      />

      {/* Interactive Directory & Ranking Table */}
      <Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
        <DirectoryExplorer
          initialResponse={initialResponse}
          categoryCounts={stats.categoryCounts}
        />
      </Suspense>
    </PageContainer>
  );
}
