"use client";

import * as React from "react";
import { Suspense } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, GitCompareArrows, Share2, Trash2 } from "lucide-react";
import { CompareMatrix } from "@/components/compare/compare-matrix";
import { CompareSelector } from "@/components/compare/compare-selector";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompare } from "@/hooks/use-compare";
import { MAX_COMPARE_SCHOOLS } from "@/lib/constants";

const CompareChart = dynamic(
  () =>
    import("@/components/compare/compare-chart").then(
      (mod) => mod.CompareChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[280px] w-full" />,
  }
);

function ComparePageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    selectedSchools,
    isHydrating,
    addSchool,
    removeSchool,
    replaceSchool,
    setSchools,
    hydrateByNpsnList,
    clearSchools,
  } = useCompare();

  const [copied, setCopied] = React.useState(false);
  const [onlyDifferences, setOnlyDifferences] = React.useState(false);
  const initializedFromUrl = React.useRef(false);

  // Hydrate from URL ?npsn=... on initial load if provided
  React.useEffect(() => {
    if (initializedFromUrl.current) return;
    initializedFromUrl.current = true;

    const rawNpsn = searchParams.get("npsn");
    if (!rawNpsn) return;

    const npsnList = rawNpsn
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, MAX_COMPARE_SCHOOLS);

    if (npsnList.length > 0) {
      hydrateByNpsnList(npsnList);
    }
  }, [searchParams, hydrateByNpsnList]);

  // Keep URL synchronized when selection changes
  React.useEffect(() => {
    if (!initializedFromUrl.current || isHydrating) return;
    const currentUrl = searchParams.get("npsn") ?? "";
    const nextUrl = selectedSchools.map((s) => s.npsn).join(",");
    if (currentUrl !== nextUrl && (selectedSchools.length > 0 || !currentUrl)) {
      router.replace(nextUrl ? `${pathname}?npsn=${nextUrl}` : pathname, {
        scroll: false,
      });
    }
  }, [selectedSchools, isHydrating, pathname, router, searchParams]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const hasMixedTiers =
    selectedSchools.some((s) => s.tier === "dasar") &&
    selectedSchools.some((s) => s.tier === "menengah");

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-6">
        <header className="border-b border-border pb-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                Side-by-Side Comparison
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Bandingkan Sekolah
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-secondary">
                Pilih hingga 3 sekolah dari 4.000 direktori (SMA, SMK, MAN/MA,
                dan SMP/MTs) untuk membandingkan peringkat, skor, indeks PTN,
                dan profil indikator secara berdampingan.
              </p>
            </div>

            {selectedSchools.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={onlyDifferences ? "primary" : "outline"}
                  size="sm"
                  onClick={() => setOnlyDifferences((prev) => !prev)}
                >
                  {onlyDifferences
                    ? "Tampilkan Semua Baris"
                    : "Sorot Perbedaan"}
                </Button>
                <Button variant="outline" size="sm" onClick={handleCopyShareLink}>
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Tautan Disalin
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Salin Tautan
                    </>
                  )}
                </Button>
                <Button variant="outline" size="sm" onClick={clearSchools}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Hapus Semua
                </Button>
              </div>
            ) : null}
          </div>
        </header>

        <CompareSelector
          selectedSchools={selectedSchools}
          onAdd={(school) => addSchool(school)}
          onLoadPreset={(preset) => setSchools(preset)}
        />

        {isHydrating && selectedSchools.length === 0 ? (
          <Skeleton className="h-80 w-full" />
        ) : selectedSchools.length === 0 ? (
          <EmptyState
            title="Belum ada sekolah yang dibandingkan"
            description="Tambahkan 2 hingga 3 sekolah melalui kolom pencarian di atas, gunakan tombol Preset cepat, atau klik Bandingkan pada tabel di halaman utama."
            actionLabel="Kembali ke Direktori"
            onAction={() => router.push("/")}
          />
        ) : (
          <div className="space-y-6">
            {selectedSchools.length === 1 ? (
              <div className="flex items-center gap-2 rounded-sm border border-border bg-subtle/60 px-3.5 py-2.5 text-xs text-secondary">
                <GitCompareArrows className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  Tambahkan minimal 1 sekolah lagi untuk membandingkan indikator
                  secara berdampingan.
                </span>
              </div>
            ) : null}

            {hasMixedTiers ? (
              <div className="rounded-sm border border-warning/30 bg-warning-soft/50 px-3.5 py-2.5 text-xs text-warning">
                Perhatian metodologi: Anda sedang membandingkan sekolah jenjang
                SMP/MTs dengan SMA/SMK/MA. Peringkat nasional dihitung terpisah
                pada masing-masing jenjang.
              </div>
            ) : null}

            <CompareMatrix
              schools={selectedSchools}
              onlyDifferences={onlyDifferences}
              onRemove={removeSchool}
              onReplace={replaceSchool}
            />

            {selectedSchools.length >= 2 ? (
              <section className="rounded-sm border border-border bg-surface p-5">
                <div className="mb-4 border-b border-border pb-3">
                  <h2 className="text-sm font-semibold tracking-tight text-foreground">
                    Visualisasi Perbandingan Indikator (Skala 0–100)
                  </h2>
                  <p className="mt-0.5 text-xs text-secondary">
                    Hanya indikator dengan data numerik tersedia yang
                    ditampilkan pada grafik.
                  </p>
                </div>
                <CompareChart schools={selectedSchools} />
              </section>
            ) : null}

            <p className="text-xs text-muted">
              Penyorotan halus hanya ditampilkan apabila minimal dua sekolah
              memiliki data indikator numerik yang terukur.{" "}
              <Link href="/metodologi" className="text-accent hover:underline">
                Pelajari metodologi pemeringkatan →
              </Link>
            </p>
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="py-10">
          <Skeleton className="h-96 w-full" />
        </PageContainer>
      }
    >
      <ComparePageContent />
    </Suspense>
  );
}
