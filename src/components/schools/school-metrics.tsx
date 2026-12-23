import { formatRank, formatScore, formatUtbkScore } from "@/lib/utils";
import type { School } from "@/types/school";

interface SchoolMetricsProps {
  school: School;
}

export function SchoolMetrics({ school }: SchoolMetricsProps) {
  const rankTierLabel =
    school.tier === "dasar"
      ? "Ranking Nasional (SMP/MTs)"
      : "Ranking Nasional (SMA/SMK/MA)";

  const metrics = [
    {
      label: rankTierLabel,
      value: formatRank(school.nationalRank),
      hint: school.nationalRank
        ? school.tier === "dasar"
          ? "Terpisah dari jenjang SMA"
          : "Jenjang menengah atas"
        : "Data belum memadai",
    },
    {
      label: "Ranking Provinsi",
      value: formatRank(school.provinceRank),
      hint: school.province,
    },
    {
      label: "Skor Utama",
      value: formatScore(school.mainScore),
      hint:
        school.mainScore !== null
          ? "Skala ternormalisasi 0–100"
          : "Tidak dibuat skor buatan",
    },
    {
      label: "Indeks PTN",
      value:
        school.ptnIndex !== null
          ? school.ptnIndex.toFixed(1)
          : "Data tidak tersedia",
      hint:
        school.tier === "dasar"
          ? "Tidak berlaku untuk SMP/MTs"
          : school.ptnIndex !== null
            ? "Indeks kesiapan historis PTN"
            : "Sumber belum tersedia",
    },
    {
      label: "Rerata UTBK (2022)",
      value: formatUtbkScore(school.rawUtbkScore),
      hint: school.ltmpt2022Rank
        ? `Arsip LTMPT #${school.ltmpt2022Rank}`
        : "Tidak tercakup di Top 1000 LTMPT",
    },
  ];

  return (
    <div className="grid grid-cols-2 divide-y divide-border border border-border bg-surface sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
      {metrics.map((item) => (
        <div key={item.label} className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
            {item.label}
          </p>
          <p className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-foreground tabular-nums">
            {item.value}
          </p>
          <p className="mt-1 text-xs text-secondary">{item.hint}</p>
        </div>
      ))}
    </div>
  );
}
