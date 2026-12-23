import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { DATA_REFERENCE_YEAR, SITE_DISCLAIMER } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <PageContainer className="py-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
              <span className="flex h-5 w-5 items-center justify-center rounded-sm border border-foreground bg-foreground font-mono text-[10px] font-bold text-page">
                ER
              </span>
              <span>EduRank ID</span>
            </div>
            <p className="mt-3 max-w-xl text-xs leading-relaxed text-secondary">
              {SITE_DISCLAIMER}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Navigasi
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link href="/" className="text-secondary hover:text-foreground">
                  Direktori & Ranking
                </Link>
              </li>
              <li>
                <Link
                  href="/sebaran"
                  className="text-secondary hover:text-foreground"
                >
                  Sebaran Provinsi
                </Link>
              </li>
              <li>
                <Link
                  href="/bandingkan"
                  className="text-secondary hover:text-foreground"
                >
                  Bandingkan Sekolah
                </Link>
              </li>
              <li>
                <Link
                  href="/metodologi"
                  className="text-secondary hover:text-foreground"
                >
                  Metodologi & Sumber Data
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Referensi Data
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-secondary">
              <li>Kemendikdasmen (NPSN & Akreditasi)</li>
              <li>Arsip LTMPT Top 1000 UTBK (2022)</li>
              <li>
                Tahun Referensi Aktif:{" "}
                <span className="font-mono text-foreground">
                  {DATA_REFERENCE_YEAR}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>EduRank ID — Platform Direktori & Analisis Pendidikan Indonesia</p>
          <p className="font-mono">Data terbuka terstruktur · Non-afiliasi resmi pemerintah</p>
        </div>
      </PageContainer>
    </footer>
  );
}
