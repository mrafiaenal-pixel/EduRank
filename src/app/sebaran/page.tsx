import type { Metadata } from "next";
import { DistributionDashboard } from "@/components/dashboard/distribution-dashboard";
import { PageContainer } from "@/components/layout/page-container";
import { RANKED_SCHOOLS } from "@/data/schools";
import { computeStats } from "@/lib/statistics";

export const metadata: Metadata = {
  title: "Sebaran Sekolah per Provinsi",
  description:
    "Visualisasi distribusi 4.000 sekolah dalam direktori EduRank ID berdasarkan 38 provinsi, jenjang pendidikan, dan status negeri/swasta.",
};

export default function SebaranPage() {
  const initialStats = computeStats(RANKED_SCHOOLS);

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-6">
        <header className="border-b border-border pb-6">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            Geographic &amp; Sector Distribution
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Sebaran Sekolah per Provinsi
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-secondary">
            Analisis persebaran geografis lintas 38 provinsi, proporsi jenjang
            pendidikan (SMA, SMK, MA, SMP, MTs), serta perbandingan negeri dan
            swasta.
          </p>
        </header>

        <DistributionDashboard initialStats={initialStats} />
      </div>
    </PageContainer>
  );
}
