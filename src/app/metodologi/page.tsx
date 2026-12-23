import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { ScoreSimulator } from "@/components/methodology/score-simulator";
import { Badge } from "@/components/ui/badge";
import {
  DATA_REFERENCE_YEAR,
  HISTORICAL_UTBK_YEAR,
  INDICATOR_WEIGHTS,
  SITE_DISCLAIMER,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Metodologi & Transparansi Data",
  description:
    "Penjelasan lengkap sumber data, pemisahan jenjang SMP dan SMA, bobot indikator, rumus normalisasi, simulator skor, dan disclaimer EduRank ID.",
};

export default function MetodologiPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="border-b border-border pb-6">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            Transparency &amp; Scoring Framework
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Metodologi &amp; Sumber Data
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-secondary">
            EduRank ID dirancang dengan prinsip transparansi indikator: setiap
            jenjang dipetakan dengan skala 1.000 sekolah per kategori, jenjang
            SMP/MTs dipisahkan penuh dari SMA/SMK/MA, dan setiap angka dapat
            ditelusuri sumber serta klasifikasinya.
          </p>
        </header>

        {/* Disclaimer Banner */}
        <section
          aria-label="Penyangkalan resmi"
          className="rounded-sm border border-border-strong/30 bg-subtle p-5"
        >
          <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Disclaimer Independen
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-secondary">
            {SITE_DISCLAIMER}
          </p>
        </section>

        {/* Tier Separation & Scale */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            1. Pemisahan Jenjang &amp; Cakupan 1.000 Sekolah per Kategori
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-sm border border-border bg-surface p-5">
              <Badge variant="accent">Jenjang Menengah Atas</Badge>
              <h3 className="mt-2 text-sm font-semibold text-foreground">
                SMA, SMK, dan MAN / MA (Masing-masing 1.000)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                Kategori <strong>Top 1000 SMA</strong>,{" "}
                <strong>Top 1000 SMK</strong>, dan{" "}
                <strong>Top 1000 MAN / MA</strong> masing-masing memuat 1.000
                satuan pendidikan. Tab gabungan{" "}
                <strong>Top 1000 SMA / SMK / MA</strong> dan{" "}
                <strong>Top 1000 Indeks PTN</strong> hanya mencakup jenjang
                menengah atas dan tidak pernah mencampurkan SMP/MTs.
              </p>
            </div>
            <div className="rounded-sm border border-border bg-surface p-5">
              <Badge variant="neutral">Jenjang Menengah Pertama</Badge>
              <h3 className="mt-2 text-sm font-semibold text-foreground">
                SMP / MTs (1.000 Sekolah Terpisah)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                Kategori <strong>Top 1000 SMP / MTs</strong> memuat 1.000
                sekolah dengan jalur pemeringkatan nasional dan provinsi
                tersendiri. Indeks PTN tidak dihitung untuk jenjang dasar
                karena tidak relevan dengan UTBK/SNBT.
              </p>
            </div>
          </div>
        </section>

        {/* Data Sources */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            2. Sumber Data &amp; Tahun Referensi
          </h2>
          <div className="divide-y divide-border border border-border bg-surface">
            <div className="grid gap-2 p-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <p className="text-sm font-semibold text-foreground">
                  Kemendikdasmen &amp; Referensi Pendidikan
                </p>
                <p className="font-mono text-xs text-muted">
                  Tahun Referensi: {DATA_REFERENCE_YEAR}
                </p>
              </div>
              <p className="text-sm text-secondary sm:col-span-8">
                Digunakan untuk verifikasi identitas resmi satuan pendidikan:
                Nomor Pokok Sekolah Nasional (NPSN 8 digit), nama resmi
                sekolah, jenjang (SMA, SMK, MA, SMP, MTs), status
                (Negeri/Swasta), alamat, serta status akreditasi.
              </p>
            </div>

            <div className="grid gap-2 p-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <p className="text-sm font-semibold text-foreground">
                  Arsip Top 1000 UTBK LTMPT
                </p>
                <p className="font-mono text-xs text-muted">
                  Tahun Referensi: {HISTORICAL_UTBK_YEAR}
                </p>
              </div>
              <p className="text-sm text-secondary sm:col-span-8">
                Rerata nilai total UTBK (kombinasi 60% Tes Potensi Skolastik dan
                40% Tes Kemampuan Akademik) beserta peringkat nasional LTMPT
                tahun {HISTORICAL_UTBK_YEAR} sebagai basis data historis
                terverifikasi untuk jenjang SMA, SMK, dan MA.
              </p>
            </div>

            <div className="grid gap-2 p-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <p className="text-sm font-semibold text-foreground">
                  Dataset Ekspansi Simulasi Skala 1000
                </p>
                <p className="font-mono text-xs text-muted">
                  Tahun Referensi: {DATA_REFERENCE_YEAR}
                </p>
              </div>
              <p className="text-sm text-secondary sm:col-span-8">
                Untuk menyediakan cakupan 1.000 entri di tiap kategori lintas 38
                provinsi, entri pelengkap menggunakan kode identifikasi{" "}
                <code className="font-mono text-foreground">SIM-JENJANG-XXXX</code>{" "}
                dengan flag{" "}
                <code className="font-mono text-foreground">isSimulated: true</code>{" "}
                agar tidak pernah tertukar dengan NPSN resmi pemerintah.
              </p>
            </div>
          </div>
        </section>

        {/* Ranking Methodology + Interactive Simulator */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            3. Normalisasi Skor, Bobot &amp; Simulator Interaktif
          </h2>
          <p className="text-sm leading-relaxed text-secondary">
            Seluruh skor dikonversi ke skala terstandar{" "}
            <span className="font-mono text-foreground">0 – 100</span> melalui
            normalisasi min-max untuk UTBK (`[400, 680]`) dan pembobotan khusus
            tiap jenjang.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-sm border border-border bg-surface p-5">
              <h3 className="text-sm font-semibold text-foreground">
                Bobot Jenjang Menengah Atas (SMA / SMK / MA)
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-secondary">
                <li className="flex justify-between border-b border-border pb-1.5">
                  <span>Nilai Akademik / UTBK Ternormalisasi</span>
                  <span className="font-mono font-semibold text-foreground">
                    {(
                      INDICATOR_WEIGHTS.secondaryWithUtbk.normalizedAcademic *
                      100
                    ).toFixed(0)}
                    %
                  </span>
                </li>
                <li className="flex justify-between border-b border-border pb-1.5">
                  <span>Indeks Kesiapan PTN</span>
                  <span className="font-mono font-semibold text-foreground">
                    {(
                      INDICATOR_WEIGHTS.secondaryWithUtbk.ptnReadiness * 100
                    ).toFixed(0)}
                    %
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Skor Akreditasi Resmi (A=96, B=80, C=64)</span>
                  <span className="font-mono font-semibold text-foreground">
                    {(
                      INDICATOR_WEIGHTS.secondaryWithUtbk.accreditation * 100
                    ).toFixed(0)}
                    %
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-sm border border-border bg-surface p-5">
              <h3 className="text-sm font-semibold text-foreground">
                Bobot Jenjang Menengah Pertama (SMP / MTs)
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-secondary">
                <li className="flex justify-between border-b border-border pb-1.5">
                  <span>Indeks Akademik Jenjang Dasar</span>
                  <span className="font-mono font-semibold text-foreground">
                    {(
                      INDICATOR_WEIGHTS.juniorSecondary.academicIndex * 100
                    ).toFixed(0)}
                    %
                  </span>
                </li>
                <li className="flex justify-between border-b border-border pb-1.5">
                  <span>Skor Akreditasi Resmi</span>
                  <span className="font-mono font-semibold text-foreground">
                    {(
                      INDICATOR_WEIGHTS.juniorSecondary.accreditation * 100
                    ).toFixed(0)}
                    %
                  </span>
                </li>
                <li className="flex justify-between text-muted">
                  <span>Indeks PTN</span>
                  <span className="font-mono">Tidak Berlaku (null)</span>
                </li>
              </ul>
            </div>
          </div>

          <ScoreSimulator />
        </section>

        {/* Data Classification */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            4. Klasifikasi Kualitas Data
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-sm border border-border bg-surface p-4">
              <Badge variant="success">Official Data</Badge>
              <p className="mt-2 text-xs leading-relaxed text-secondary">
                Data identitas resmi (NPSN, nama, jenjang, status, akreditasi)
                dari referensi Kemendikdasmen tahun {DATA_REFERENCE_YEAR}.
              </p>
            </div>

            <div className="rounded-sm border border-border bg-surface p-4">
              <Badge variant="accent">Historical Data</Badge>
              <p className="mt-2 text-xs leading-relaxed text-secondary">
                Data capaian akademik yang bersumber dari arsip publik LTMPT Top
                1000 Sekolah tahun {HISTORICAL_UTBK_YEAR} yang dapat
                diverifikasi.
              </p>
            </div>

            <div className="rounded-sm border border-border bg-surface p-4">
              <Badge variant="warning">Estimated Data</Badge>
              <p className="mt-2 text-xs leading-relaxed text-secondary">
                Data simulasi atau estimasi indikator untuk jenjang/sekolah
                ekspansi skala 1.000 yang ditandai eksplisit dengan{" "}
                <code className="font-mono text-foreground">isSimulated</code>.
              </p>
            </div>

            <div className="rounded-sm border border-border bg-surface p-4">
              <Badge variant="neutral">Unavailable Data</Badge>
              <p className="mt-2 text-xs leading-relaxed text-secondary">
                Indikator belum tersedia di sumber publik. Sistem menolak
                membuat angka estimasi fiktif dan menyimpan{" "}
                <code className="font-mono text-foreground">null</code>.
              </p>
            </div>
          </div>
        </section>

        <div className="border-t border-border pt-6 text-xs text-secondary">
          <Link href="/" className="font-medium text-accent hover:underline">
            ← Kembali ke Direktori &amp; Pemeringkatan Sekolah
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
