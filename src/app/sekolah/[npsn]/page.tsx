import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ExternalLink, GitCompareArrows, Info } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { SchoolDetailActions } from "@/components/schools/school-detail-actions";
import {
  SchoolIndicatorChart,
  type BenchmarkPoint,
} from "@/components/schools/school-indicator-chart";
import { SchoolMetrics } from "@/components/schools/school-metrics";
import {
  AccreditationBadge,
  DataQualityBadge,
  SchoolStatusBadge,
} from "@/components/schools/school-status-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getSchoolByNpsn, RANKED_SCHOOLS } from "@/data/schools";
import { SITE_DISCLAIMER } from "@/lib/constants";
import { getSchoolsByCategory } from "@/lib/ranking";
import {
  formatDataQualityIndonesian,
  formatRank,
  formatScore,
  formatUtbkScore,
} from "@/lib/utils";
import type { CategoryId, School } from "@/types/school";

interface SchoolDetailPageProps {
  params: Promise<{ npsn: string }>;
}

export async function generateMetadata({
  params,
}: SchoolDetailPageProps): Promise<Metadata> {
  const { npsn } = await params;
  const school = getSchoolByNpsn(npsn);
  if (!school) {
    return { title: "Sekolah Tidak Ditemukan" };
  }
  return {
    title: `${school.name} (NPSN ${school.npsn})`,
    description: `Profil sekolah, peringkat nasional dan provinsi, serta indikator akademik ${school.name} di ${school.city}, ${school.province}.`,
  };
}

function avgOf(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return Number((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(2));
}

export default async function SchoolDetailPage({
  params,
}: SchoolDetailPageProps) {
  const { npsn } = await params;
  const school = getSchoolByNpsn(npsn);

  if (!school) {
    notFound();
  }

  const levelCategory: CategoryId =
    school.level === "SMA"
      ? "sma"
      : school.level === "SMK"
        ? "smk"
        : school.level === "MA"
          ? "man-ma"
          : "smp-mts";

  const scopedCategory = getSchoolsByCategory(RANKED_SCHOOLS, levelCategory);
  const categoryEntry = scopedCategory.find((s) => s.npsn === school.npsn);
  const categoryRank = categoryEntry?.categoryRank ?? null;

  // Benchmark averages for same tier/level & same province
  const sameLevelSchools = RANKED_SCHOOLS.filter(
    (s) => s.level === school.level
  );
  const sameProvTierSchools = RANKED_SCHOOLS.filter(
    (s) => s.tier === school.tier && s.province === school.province
  );

  const benchmarkData: BenchmarkPoint[] = [
    {
      metric: "Skor Utama",
      school: school.mainScore,
      provinceAverage: avgOf(sameProvTierSchools.map((s) => s.mainScore)),
      levelAverage: avgOf(sameLevelSchools.map((s) => s.mainScore)),
    },
    {
      metric: "Akademik Norm.",
      school: school.normalizedAcademicScore,
      provinceAverage: avgOf(
        sameProvTierSchools.map((s) => s.normalizedAcademicScore)
      ),
      levelAverage: avgOf(
        sameLevelSchools.map((s) => s.normalizedAcademicScore)
      ),
    },
    ...(school.tier === "menengah"
      ? [
          {
            metric: "Indeks PTN",
            school: school.ptnIndex,
            provinceAverage: avgOf(sameProvTierSchools.map((s) => s.ptnIndex)),
            levelAverage: avgOf(sameLevelSchools.map((s) => s.ptnIndex)),
          },
        ]
      : []),
    {
      metric: "Akreditasi",
      school: school.accreditationScore,
      provinceAverage: avgOf(
        sameProvTierSchools.map((s) => s.accreditationScore)
      ),
      levelAverage: avgOf(sameLevelSchools.map((s) => s.accreditationScore)),
    },
  ];

  // Peer schools in the same level & tier for quick direct comparison
  const peers: School[] = sameLevelSchools
    .filter((s) => s.npsn !== school.npsn && s.mainScore !== null)
    .sort((a, b) => {
      const sameProvDiff =
        (a.province === school.province ? 0 : 1) -
        (b.province === school.province ? 0 : 1);
      if (sameProvDiff !== 0) return sameProvDiff;
      const scoreDiffA = Math.abs(
        (a.mainScore ?? 0) - (school.mainScore ?? 70)
      );
      const scoreDiffB = Math.abs(
        (b.mainScore ?? 0) - (school.mainScore ?? 70)
      );
      return scoreDiffA - scoreDiffB;
    })
    .slice(0, 3);

  const directCompareWithPeersHref = `/bandingkan?npsn=${[
    school.npsn,
    ...peers.slice(0, 2).map((p) => p.npsn),
  ].join(",")}`;

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-8">
        <SchoolDetailActions school={school} />

        {/* Header */}
        <header className="border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral" className="font-mono">
              NPSN {school.npsn}
            </Badge>
            <Badge variant="neutral">{school.level}</Badge>
            <SchoolStatusBadge status={school.status} />
            <div className="inline-flex items-center gap-1.5 text-xs text-secondary">
              <span>Akreditasi:</span>
              <AccreditationBadge accreditation={school.accreditation} />
            </div>
            <DataQualityBadge
              quality={school.dataQuality}
              isSimulated={school.isSimulated}
            />
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {school.name}
          </h1>

          <p className="mt-2 text-sm text-secondary">
            {school.address ?? "Alamat terperinci tidak tersedia"} ·{" "}
            <span className="font-medium text-foreground">{school.city}</span>,{" "}
            {school.province}
          </p>
        </header>

        {/* Metrics strip */}
        <section aria-label="Metrik peringkat dan skor sekolah">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Ringkasan Indikator &amp; Peringkat
            </h2>
            <span className="font-mono text-xs text-secondary">
              Ranking Kategori ({school.level}): {formatRank(categoryRank)}
            </span>
          </div>
          <SchoolMetrics school={school} />
        </section>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Interactive Benchmark Chart */}
            <section className="rounded-sm border border-border bg-surface p-5">
              <div className="mb-4 border-b border-border pb-3">
                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                  Komparasi Skor vs Tolok Ukur Provinsi &amp; Jenjang
                </h2>
                <p className="mt-0.5 text-xs text-secondary">
                  Membandingkan indikator {school.name} terhadap rata-rata
                  provinsi ({school.province}) dan rata-rata jenjang{" "}
                  {school.level} nasional.
                </p>
              </div>
              <SchoolIndicatorChart
                schoolName={school.name}
                levelLabel={school.level}
                provinceName={school.province}
                data={benchmarkData}
              />
            </section>

            {/* School Overview */}
            <section className="rounded-sm border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                School Overview
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                {school.overview}
              </p>

              <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-muted">Tahun Referensi</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground">
                    {school.dataYear}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Klasifikasi Data</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatDataQualityIndonesian(school.dataQuality)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Sumber Rujukan</dt>
                  <dd className="mt-0.5 text-foreground">{school.source}</dd>
                </div>
              </dl>
            </section>

            {/* Academic Performance */}
            <section className="rounded-sm border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Academic Performance
              </h2>
              <p className="mt-1 text-xs text-secondary">
                Rincian indikator akademik yang digunakan dalam normalisasi skor
                jenjang {school.level}.
              </p>

              <div className="mt-4 divide-y divide-border border border-border">
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-secondary">
                    Skor Utama Ternormalisasi (0–100)
                  </span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">
                    {formatScore(school.mainScore)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-secondary">
                    Rerata Nilai UTBK LTMPT (Arsip 2022)
                  </span>
                  <span className="font-mono text-foreground tabular-nums">
                    {formatUtbkScore(school.rawUtbkScore)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-secondary">
                    Peringkat LTMPT Nasional (Arsip 2022)
                  </span>
                  <span className="font-mono text-foreground tabular-nums">
                    {school.ltmpt2022Rank
                      ? `#${school.ltmpt2022Rank}`
                      : "Data tidak tersedia"}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-secondary">
                    Indeks Akademik Jenjang ({school.level})
                  </span>
                  <span className="font-mono text-foreground tabular-nums">
                    {formatScore(school.normalizedAcademicScore)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-secondary">
                    Konversi Skor Akreditasi
                  </span>
                  <span className="font-mono text-foreground tabular-nums">
                    {school.accreditationScore !== null
                      ? `${school.accreditationScore} (Akreditasi ${school.accreditation})`
                      : "Data tidak tersedia"}
                  </span>
                </div>
              </div>
            </section>

            {/* PTN Performance */}
            <section className="rounded-sm border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                PTN Performance
              </h2>
              <div className="mt-3 flex items-baseline justify-between border-b border-border pb-3">
                <span className="text-xs text-secondary">
                  Indeks Kesiapan &amp; Penerimaan PTN
                </span>
                <span className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {school.ptnIndex !== null
                    ? `${school.ptnIndex.toFixed(1)} / 100`
                    : "Data tidak tersedia"}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-secondary">
                {school.ptnNotes ??
                  "Data historis penerimaan PTN (SNBP/SNBT) belum tersedia dari sumber terbuka terverifikasi."}
              </p>
            </section>

            {/* Ranking History */}
            <section className="rounded-sm border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Ranking History
              </h2>
              {school.rankingHistory.length === 0 ? (
                <div className="mt-3 rounded-sm border border-border bg-subtle/50 p-4 text-xs text-secondary">
                  <p className="font-medium text-foreground">
                    Data historis multi-tahun tidak tersedia
                  </p>
                  <p className="mt-1">
                    Sekolah ini belum memiliki arsip peringkat nasional
                    multi-tahun yang dapat diverifikasi. EduRank ID tidak
                    menampilkan grafik tren fiktif apabila data historis tidak
                    tersedia.
                  </p>
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  <div className="overflow-x-auto border border-border">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border bg-subtle text-[11px] uppercase tracking-wider text-muted">
                        <tr>
                          <th className="px-3 py-2">Tahun</th>
                          <th className="px-3 py-2">Peringkat Nasional</th>
                          <th className="px-3 py-2 text-right">Skor UTBK</th>
                          <th className="px-3 py-2">Sumber</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {school.rankingHistory.map((point) => (
                          <tr key={point.year}>
                            <td className="px-3 py-2 font-mono font-semibold text-foreground">
                              {point.year}
                            </td>
                            <td className="px-3 py-2 font-mono text-foreground tabular-nums">
                              {formatRank(point.nationalRank)}
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-foreground tabular-nums">
                              {formatUtbkScore(point.score)}
                            </td>
                            <td className="px-3 py-2 text-secondary">
                              {point.source}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-muted">
                    Catatan: Arsip publik terstandar nasional LTMPT terakhir
                    dirilis pada tahun 2022; titik tahun lainnya tidak dibuat
                    secara sintetis.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {/* School Strengths */}
            <section className="rounded-sm border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                School Strengths
              </h2>
              {school.strengths.length > 0 ? (
                <ul className="mt-3 space-y-2 text-sm text-secondary">
                  {school.strengths.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted">
                  Data keunggulan terverifikasi belum tersedia.
                </p>
              )}

              {school.level === "SMK" ? (
                <div className="mt-5 space-y-4 border-t border-border pt-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Kompetensi Keahlian &amp; Kejuruan
                    </h3>
                    {school.vocationalMajors &&
                    school.vocationalMajors.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {school.vocationalMajors.map((major) => (
                          <Badge key={major} variant="neutral">
                            {major}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-muted">
                        Data tidak tersedia
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Kerja Sama Industri
                    </h3>
                    {school.industryPartners &&
                    school.industryPartners.length > 0 ? (
                      <ul className="mt-1.5 space-y-1 text-xs text-secondary">
                        {school.industryPartners.map((partner) => (
                          <li key={partner}>{partner}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-xs text-muted">
                        Data kemitraan industri belum tersedia.
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
            </section>

            {/* Peer Comparison Panel */}
            {peers.length > 0 ? (
              <section className="rounded-sm border border-border bg-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold tracking-tight text-foreground">
                    Sekolah Pembanding Terdekat
                  </h2>
                  <Link
                    href={directCompareWithPeersHref}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                    Bandingkan
                  </Link>
                </div>
                <p className="mt-1 text-xs text-secondary">
                  Sekolah jenjang {school.level} di {school.province} atau
                  rentang skor terdekat.
                </p>

                <ul className="mt-3 divide-y divide-border border border-border">
                  {peers.map((peer) => (
                    <li key={peer.npsn}>
                      <Link
                        href={`/sekolah/${peer.npsn}`}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs transition-colors hover:bg-hover"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {peer.name}
                          </p>
                          <p className="truncate text-[11px] text-muted">
                            {peer.city}, {peer.province}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 font-mono text-foreground tabular-nums">
                          <span>{formatScore(peer.mainScore)}</span>
                          <ArrowUpRight className="h-3 w-3 text-muted" aria-hidden="true" />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Official References */}
            <section className="rounded-sm border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Official References
              </h2>
              {school.officialLinks.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {school.officialLinks.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted">
                  Tautan rujukan resmi tidak tersedia untuk entri simulasi.
                </p>
              )}

              <div className="mt-4 flex items-start gap-2 rounded-sm border border-border bg-subtle/60 p-3 text-[11px] leading-relaxed text-secondary">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                <p>{SITE_DISCLAIMER}</p>
              </div>

              <div className="mt-3">
                <Link
                  href="/metodologi"
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Pelajari metodologi pemeringkatan →
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </PageContainer>
  );
}
