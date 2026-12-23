"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES } from "@/lib/constants";
import { cn, formatRank, formatScore, slugifyParam } from "@/lib/utils";
import type { CategoryId, ProvinceStat, StatsApiResponse } from "@/types/school";

const ProvinceTotalChart = dynamic(
  () =>
    import("@/components/dashboard/province-chart").then(
      (mod) => mod.ProvinceTotalChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[340px] w-full" />,
  }
);

const StatusComparisonChart = dynamic(
  () =>
    import("@/components/dashboard/province-chart").then(
      (mod) => mod.StatusComparisonChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[340px] w-full" />,
  }
);

const LevelDistributionChart = dynamic(
  () =>
    import("@/components/dashboard/level-distribution-chart").then(
      (mod) => mod.LevelDistributionChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[320px] w-full" />,
  }
);

type ProvinceSortMode = "count-desc" | "name-asc" | "score-desc";
type CategoryScope = "all" | CategoryId;

export function DistributionDashboard({
  initialStats,
}: {
  initialStats: StatsApiResponse;
}) {
  const [category, setCategory] = React.useState<CategoryScope>("all");
  const [provinceSort, setProvinceSort] =
    React.useState<ProvinceSortMode>("count-desc");
  const [topLimit, setTopLimit] = React.useState<number>(18);
  const [selectedProvinceName, setSelectedProvinceName] = React.useState<string>(
    initialStats.provinceStats[0]?.province ?? ""
  );
  const [stats, setStats] = React.useState<StatsApiResponse>(initialStats);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const isFirst = React.useRef(true);

  const loadStats = React.useCallback(async (cat: CategoryScope) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/stats?category=${cat}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as StatsApiResponse;
      setStats(data);
      if (data.provinceStats.length > 0) {
        setSelectedProvinceName((prev) =>
          data.provinceStats.some((p) => p.province === prev)
            ? prev
            : data.provinceStats[0].province
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat statistik distribusi provinsi."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    loadStats(category);
  }, [category, loadStats]);

  const sortedProvinces = React.useMemo(() => {
    const copy = [...stats.provinceStats];
    copy.sort((a, b) => {
      if (provinceSort === "name-asc") {
        return a.province.localeCompare(b.province, "id");
      }
      if (provinceSort === "score-desc") {
        return (b.averageScore ?? -1) - (a.averageScore ?? -1);
      }
      return b.total - a.total || a.province.localeCompare(b.province, "id");
    });
    return copy;
  }, [stats.provinceStats, provinceSort]);

  const chartProvinces = React.useMemo(
    () => sortedProvinces.slice(0, topLimit),
    [sortedProvinces, topLimit]
  );

  const activeProvince: ProvinceStat | undefined =
    sortedProvinces.find((p) => p.province === selectedProvinceName) ??
    sortedProvinces[0];

  const negeriPct =
    stats.totalSchools > 0
      ? ((stats.statusDistribution.negeri / stats.totalSchools) * 100).toFixed(
          1
        )
      : "0.0";
  const swastaPct =
    stats.totalSchools > 0
      ? ((stats.statusDistribution.swasta / stats.totalSchools) * 100).toFixed(
          1
        )
      : "0.0";

  const directoryFilterLink = activeProvince
    ? `/?${category !== "all" ? `tab=${category}&` : ""}province=${slugifyParam(activeProvince.province)}`
    : "/";

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col gap-3 rounded-sm border border-border bg-subtle/40 p-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            label="Filter Kategori"
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryScope)}
            options={[
              { value: "all", label: "Seluruh Dataset (4.000 Sekolah)" },
              ...CATEGORIES.map((c) => ({
                value: c.id,
                label: c.label,
              })),
            ]}
          />
          <Select
            label="Urutan Provinsi"
            value={provinceSort}
            onChange={(e) =>
              setProvinceSort(e.target.value as ProvinceSortMode)
            }
            options={[
              { value: "count-desc", label: "Jumlah Sekolah Terbanyak" },
              { value: "name-asc", label: "Nama Provinsi A–Z" },
              { value: "score-desc", label: "Rata-rata Skor Tertinggi" },
            ]}
          />
          <Select
            label="Cakupan Grafik"
            value={String(topLimit)}
            onChange={(e) => setTopLimit(Number(e.target.value))}
            options={[
              { value: "12", label: "Top 12 Provinsi" },
              { value: "18", label: "Top 18 Provinsi" },
              { value: "38", label: "Semua 38 Provinsi" },
            ]}
          />
        </div>
        <div className="font-mono text-xs text-muted tabular-nums">
          {loading
            ? "Memperbarui statistik..."
            : `${stats.totalSchools.toLocaleString("id-ID")} entri · ${stats.totalProvinces} provinsi`}
        </div>
      </div>

      {/* Dataset caveat */}
      <div className="flex items-start gap-2.5 rounded-sm border border-border bg-surface px-4 py-3 text-xs text-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <p>
          Catatan cakupan data: Jumlah sekolah pada grafik merupakan{" "}
          <strong className="text-foreground">
            entri direktori EduRank ID ({stats.verifiedSchools} terverifikasi &amp;{" "}
            {stats.simulatedSchools.toLocaleString("id-ID")} simulasi skala 1.000/jenjang)
          </strong>
          , bukan total populasi seluruh sekolah nasional di Indonesia.
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => loadStats(category)} />
      ) : (
        <>
          {/* Summary KPI strip */}
          <div className="grid grid-cols-1 divide-y divide-border border border-border bg-surface sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Total Sekolah Terdaftar
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-foreground tabular-nums">
                {stats.totalSchools.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-xs text-secondary">
                {stats.rankedSchools.toLocaleString("id-ID")} memiliki skor terukur
              </p>
            </div>

            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Provinsi Terbanyak
              </p>
              <p className="mt-1.5 text-lg font-bold tracking-tight text-foreground">
                {stats.mostRepresentedProvince?.province ?? "—"}
              </p>
              <p className="mt-1 font-mono text-xs text-secondary tabular-nums">
                {stats.mostRepresentedProvince
                  ? `${stats.mostRepresentedProvince.count} entri sekolah`
                  : "Data tidak tersedia"}
              </p>
            </div>

            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Negeri vs Swasta
              </p>
              <p className="mt-1.5 font-mono text-lg font-bold text-foreground tabular-nums">
                {stats.statusDistribution.negeri.toLocaleString("id-ID")} /{" "}
                {stats.statusDistribution.swasta.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 font-mono text-xs text-secondary tabular-nums">
                {negeriPct}% Negeri · {swastaPct}% Swasta
              </p>
            </div>

            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Cakupan Jenjang
              </p>
              <p className="mt-1.5 font-mono text-lg font-bold text-foreground tabular-nums">
                {stats.levelDistribution.filter((l) => l.count > 0).length}{" "}
                Jenjang
              </p>
              <p className="mt-1 text-xs text-secondary">
                {stats.levelDistribution
                  .filter((l) => l.count > 0)
                  .map((l) => `${l.level}: ${l.count}`)
                  .join(" · ")}
              </p>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-sm border border-border bg-surface p-5 lg:col-span-8">
              <div className="mb-4 border-b border-border pb-3">
                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                  Jumlah Sekolah Berdasarkan Provinsi ({chartProvinces.length}{" "}
                  Ditampilkan)
                </h2>
                <p className="mt-0.5 text-xs text-secondary">
                  Distribusi entri dataset pada {stats.totalProvinces} provinsi
                  di Indonesia.
                </p>
              </div>
              <ProvinceTotalChart data={chartProvinces} />
            </section>

            <section className="rounded-sm border border-border bg-surface p-5 lg:col-span-4">
              <div className="mb-4 border-b border-border pb-3">
                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                  Distribusi Jenjang Pendidikan
                </h2>
                <p className="mt-0.5 text-xs text-secondary">
                  Proporsi SMA, SMK, MA, SMP, dan MTs dalam cakupan terpilih.
                </p>
              </div>
              <LevelDistributionChart data={stats.levelDistribution} />
            </section>

            <section className="rounded-sm border border-border bg-surface p-5 lg:col-span-12">
              <div className="mb-4 border-b border-border pb-3">
                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                  Perbandingan Sekolah Negeri dan Swasta per Provinsi
                </h2>
                <p className="mt-0.5 text-xs text-secondary">
                  Komposisi status penyelenggaraan satuan pendidikan di tiap
                  provinsi.
                </p>
              </div>
              <StatusComparisonChart data={chartProvinces} />
            </section>
          </div>

          {/* Interactive Province Drill-Down + Table */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="overflow-x-auto rounded-sm border border-border bg-surface lg:col-span-7">
              <div className="border-b border-border px-4 py-3">
                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                  Klik Provinsi untuk Melihat Top 5 Sekolah
                </h2>
              </div>
              <div className="max-h-[420px] overflow-y-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 border-b border-border bg-subtle text-[11px] font-semibold uppercase tracking-wider text-secondary">
                    <tr>
                      <th className="px-4 py-2.5">Provinsi</th>
                      <th className="px-4 py-2.5 text-right">Total</th>
                      <th className="px-4 py-2.5 text-right">Negeri</th>
                      <th className="px-4 py-2.5 text-right">Swasta</th>
                      <th className="px-4 py-2.5 text-right">Rerata Skor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {sortedProvinces.map((row) => {
                      const active =
                        activeProvince?.province === row.province;
                      return (
                        <tr
                          key={row.province}
                          onClick={() => setSelectedProvinceName(row.province)}
                          className={cn(
                            "cursor-pointer transition-colors hover:bg-hover/70",
                            active && "bg-accent-soft/60"
                          )}
                        >
                          <td className="px-4 py-2.5 font-medium text-foreground">
                            {row.province}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground tabular-nums">
                            {row.total}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-secondary tabular-nums">
                            {row.negeri}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-secondary tabular-nums">
                            {row.swasta}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-foreground tabular-nums">
                            {row.averageScore !== null
                              ? row.averageScore.toFixed(2)
                              : "Data tidak tersedia"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Province Drill-Down Panel */}
            <aside className="rounded-sm border border-border bg-surface p-5 lg:col-span-5">
              {activeProvince ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                        Sorotan Provinsi
                      </p>
                      <h3 className="mt-0.5 text-lg font-bold tracking-tight text-foreground">
                        {activeProvince.province}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-secondary tabular-nums">
                        {activeProvince.total} entri ({activeProvince.negeri}{" "}
                        Negeri · {activeProvince.swasta} Swasta)
                      </p>
                    </div>
                    <Link
                      href={directoryFilterLink}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      Buka Direktori
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Top 5 Sekolah di {activeProvince.province}
                    </h4>
                    {activeProvince.topSchools.length > 0 ? (
                      <ul className="mt-2 divide-y divide-border border border-border">
                        {activeProvince.topSchools.map((sch, idx) => (
                          <li key={sch.npsn}>
                            <Link
                              href={`/sekolah/${sch.npsn}`}
                              className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-hover"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-xs font-semibold text-accent">
                                    #{idx + 1}
                                  </span>
                                  <span className="truncate text-xs font-medium text-foreground">
                                    {sch.name}
                                  </span>
                                  <Badge variant="neutral">{sch.level}</Badge>
                                </div>
                                <span className="block font-mono text-[10px] text-muted">
                                  NPSN {sch.npsn} · Nas{" "}
                                  {formatRank(sch.nationalRank)}
                                </span>
                              </div>
                              <span className="shrink-0 font-mono text-xs font-bold text-foreground tabular-nums">
                                {formatScore(sch.mainScore)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-muted">
                        Belum ada sekolah dengan skor terukur pada cakupan ini.
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
