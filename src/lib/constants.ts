import type { CategoryId, SchoolLevel, SortOption } from "@/types/school";

export interface CategoryDefinition {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  levels: SchoolLevel[];
  maxRankedEntries?: number;
  requiresPtnIndex?: boolean;
  tierLabel: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: "menengah",
    label: "Top 1000 SMA / SMK / MA",
    shortLabel: "SMA/SMK/MA",
    description:
      "Pemeringkatan Top 1000 khusus jenjang pendidikan menengah atas (SMA, SMK, dan MA). Terpisah dari jenjang SMP/MTs.",
    levels: ["SMA", "SMK", "MA"],
    maxRankedEntries: 1000,
    tierLabel: "Jenjang Menengah Atas",
  },
  {
    id: "sma",
    label: "Top 1000 SMA",
    shortLabel: "SMA",
    description:
      "Direktori & pemeringkatan 1.000 Sekolah Menengah Atas (SMA) negeri dan swasta lintas 38 provinsi.",
    levels: ["SMA"],
    maxRankedEntries: 1000,
    tierLabel: "Khusus SMA",
  },
  {
    id: "smk",
    label: "Top 1000 SMK",
    shortLabel: "SMK",
    description:
      "Direktori & pemeringkatan 1.000 Sekolah Menengah Kejuruan (SMK) berdasarkan indikator akademik & kompetensi vokasi.",
    levels: ["SMK"],
    maxRankedEntries: 1000,
    tierLabel: "Khusus SMK",
  },
  {
    id: "man-ma",
    label: "Top 1000 MAN / MA",
    shortLabel: "MAN / MA",
    description:
      "Direktori & pemeringkatan 1.000 Madrasah Aliyah Negeri dan Swasta (MAN/MA) seluruh Indonesia.",
    levels: ["MA"],
    maxRankedEntries: 1000,
    tierLabel: "Khusus MAN / MA",
  },
  {
    id: "smp-mts",
    label: "Top 1000 SMP / MTs",
    shortLabel: "SMP / MTs",
    description:
      "Pemeringkatan 1.000 Sekolah Menengah Pertama & Madrasah Tsanawiyah (SMP/MTs) dengan metodologi jenjang dasar, terpisah dari SMA.",
    levels: ["SMP", "MTs"],
    maxRankedEntries: 1000,
    tierLabel: "Khusus SMP / MTs",
  },
  {
    id: "indeks-ptn",
    label: "Top 1000 Indeks PTN",
    shortLabel: "Indeks PTN",
    description:
      "Pemeringkatan Top 1000 SMA, SMK, dan MA berdasarkan indeks historis kesiapan dan penerimaan perguruan tinggi negeri.",
    levels: ["SMA", "SMK", "MA"],
    maxRankedEntries: 1000,
    requiresPtnIndex: true,
    tierLabel: "Indeks PTN (Menengah Atas)",
  },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "rank-asc", label: "Peringkat Tertinggi" },
  { value: "score-desc", label: "Skor Tertinggi" },
  { value: "ptn-desc", label: "Indeks PTN Tertinggi" },
  { value: "name-asc", label: "Nama A–Z" },
];

export const SCHOOL_LEVELS: SchoolLevel[] = ["SMA", "SMK", "MA", "SMP", "MTs"];
export const UPPER_SECONDARY_LEVELS: SchoolLevel[] = ["SMA", "SMK", "MA"];
export const JUNIOR_SECONDARY_LEVELS: SchoolLevel[] = ["SMP", "MTs"];

export const ACCREDITATION_OPTIONS: ("A" | "B" | "C")[] = ["A", "B", "C"];

export const DEFAULT_PAGE_LIMIT = 20;
export const PAGE_LIMIT_OPTIONS = [15, 20, 50, 100] as const;
export const MAX_COMPARE_SCHOOLS = 3;
export const DATA_REFERENCE_YEAR = 2025;
export const HISTORICAL_UTBK_YEAR = 2022;

export const INDICATOR_WEIGHTS = {
  secondaryWithUtbk: {
    normalizedAcademic: 0.55,
    ptnReadiness: 0.30,
    accreditation: 0.15,
  },
  secondaryWithoutUtbk: {
    academicIndex: 0.60,
    ptnReadiness: 0.20,
    accreditation: 0.20,
  },
  juniorSecondary: {
    academicIndex: 0.70,
    accreditation: 0.30,
  },
} as const;

export const SITE_DISCLAIMER =
  "EduRank ID merupakan platform direktori dan analisis pendidikan independen. Pemeringkatan yang ditampilkan memisahkan jenjang menengah atas (SMA/SMK/MA) dan jenjang menengah pertama (SMP/MTs), menggabungkan arsip historis terverifikasi dengan data simulasi ekspansi berlabel eksplisit, dan bukan merupakan pemeringkatan resmi pemerintah.";
