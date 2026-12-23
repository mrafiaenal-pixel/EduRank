import { z } from "zod";
import { DEFAULT_PAGE_LIMIT } from "@/lib/constants";
import { getSchoolsByCategory } from "@/lib/ranking";
import { unslugifyProvince } from "@/lib/utils";
import type {
  CategoryId,
  DataSourceFilter,
  PaginationMeta,
  School,
  SchoolFilterParams,
  SortOption,
} from "@/types/school";

export const schoolQuerySchema = z.object({
  category: z
    .enum(["menengah", "umum", "sma", "smk", "man-ma", "smp-mts", "indeks-ptn"])
    .default("menengah"),
  q: z.string().trim().max(120).default(""),
  province: z.string().trim().max(80).default("all"),
  status: z.enum(["all", "negeri", "swasta"]).default("all"),
  level: z.enum(["all", "SMA", "SMK", "MA", "SMP", "MTs"]).default("all"),
  accreditation: z.enum(["all", "A", "B", "C"]).default("all"),
  dataSource: z.enum(["all", "verified", "simulated"]).default("all"),
  minScore: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
    z.number().min(0).max(100).nullable().default(null)
  ),
  maxScore: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
    z.number().min(0).max(100).nullable().default(null)
  ),
  sort: z
    .enum(["rank-asc", "score-desc", "ptn-desc", "name-asc"])
    .default("rank-asc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_LIMIT),
});

export const npsnParamSchema = z
  .string()
  .trim()
  .regex(/^(?:\d{8}|SIM-(?:SMA|SMK|MA|SMP|MTS)-\d{4}|SIM-\d{3,6})$/, {
    message:
      "Format NPSN harus 8 digit angka resmi atau kode simulasi SIM-JENJANG-XXXX.",
  });

export function normalizeCategoryParam(raw: string): CategoryId {
  if (raw === "umum" || raw === "sma-smk") return "menengah";
  if (
    raw === "menengah" ||
    raw === "sma" ||
    raw === "smk" ||
    raw === "man-ma" ||
    raw === "smp-mts" ||
    raw === "indeks-ptn"
  ) {
    return raw;
  }
  return "menengah";
}

export function parseSchoolFilters(
  rawParams: Record<string, string | string[] | undefined>,
  availableProvinces: string[]
): SchoolFilterParams {
  const flat: Record<string, string | undefined> = {};
  for (const [key, val] of Object.entries(rawParams)) {
    const first = Array.isArray(val) ? val[0] : val;
    if (first !== undefined) {
      flat[key] = first;
    }
  }

  if (!flat.category && flat.tab) {
    flat.category = flat.tab;
  }
  if (flat.category === "umum" || flat.category === "sma-smk") {
    flat.category = "menengah";
  }

  const parsed = schoolQuerySchema.safeParse(flat);
  if (!parsed.success) {
    return {
      category: "menengah",
      q: "",
      province: "all",
      status: "all",
      level: "all",
      accreditation: "all",
      dataSource: "all",
      minScore: null,
      maxScore: null,
      sort: "rank-asc",
      page: 1,
      limit: DEFAULT_PAGE_LIMIT,
    };
  }

  const data = parsed.data;
  const resolvedProvince =
    data.province === "all"
      ? "all"
      : unslugifyProvince(data.province, availableProvinces);

  return {
    category: normalizeCategoryParam(data.category),
    q: data.q,
    province: resolvedProvince,
    status: data.status,
    level: data.level,
    accreditation: data.accreditation,
    dataSource: data.dataSource as DataSourceFilter,
    minScore: data.minScore,
    maxScore: data.maxScore,
    sort: data.sort as SortOption,
    page: data.page,
    limit: data.limit,
  };
}

export function sortSchools(
  schools: School[],
  sort: SortOption,
  category: CategoryId
): School[] {
  const copy = [...schools];

  copy.sort((a, b) => {
    if (sort === "name-asc") {
      return a.name.localeCompare(b.name, "id");
    }

    if (sort === "ptn-desc") {
      const ptnA = a.ptnIndex ?? -1;
      const ptnB = b.ptnIndex ?? -1;
      if (ptnB !== ptnA) return ptnB - ptnA;
      return (b.mainScore ?? -1) - (a.mainScore ?? -1);
    }

    if (sort === "score-desc") {
      const scoreA = a.mainScore ?? -1;
      const scoreB = b.mainScore ?? -1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (b.ptnIndex ?? -1) - (a.ptnIndex ?? -1);
    }

    const rankA =
      category === "menengah"
        ? a.categoryRank ?? a.nationalRank ?? Number.MAX_SAFE_INTEGER
        : a.categoryRank ?? Number.MAX_SAFE_INTEGER;
    const rankB =
      category === "menengah"
        ? b.categoryRank ?? b.nationalRank ?? Number.MAX_SAFE_INTEGER
        : b.categoryRank ?? Number.MAX_SAFE_INTEGER;

    if (rankA !== rankB) return rankA - rankB;
    return a.name.localeCompare(b.name, "id");
  });

  return copy;
}

export function filterAndPaginateSchools(
  allRankedSchools: School[],
  filters: SchoolFilterParams
): {
  items: School[];
  filteredTotal: number;
  pagination: PaginationMeta;
  allFiltered: School[];
} {
  const inCategory = getSchoolsByCategory(allRankedSchools, filters.category);
  const query = filters.q.toLowerCase();

  const filtered = inCategory.filter((school) => {
    if (query) {
      const haystack = [
        school.name,
        school.npsn,
        school.city,
        school.province,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (
      filters.province !== "all" &&
      school.province.toLowerCase() !== filters.province.toLowerCase()
    ) {
      return false;
    }

    if (filters.status !== "all" && school.status !== filters.status) {
      return false;
    }

    if (filters.level !== "all" && school.level !== filters.level) {
      return false;
    }

    if (
      filters.accreditation !== "all" &&
      school.accreditation !== filters.accreditation
    ) {
      return false;
    }

    if (filters.dataSource === "verified" && school.isSimulated) {
      return false;
    }
    if (filters.dataSource === "simulated" && !school.isSimulated) {
      return false;
    }

    if (filters.minScore !== null) {
      if (school.mainScore === null || school.mainScore < filters.minScore) {
        return false;
      }
    }

    if (filters.maxScore !== null) {
      if (school.mainScore === null || school.mainScore > filters.maxScore) {
        return false;
      }
    }

    return true;
  });

  const sorted = sortSchools(filtered, filters.sort, filters.category);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / filters.limit));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * filters.limit;
  const items = sorted.slice(start, start + filters.limit);

  return {
    items,
    filteredTotal: totalItems,
    allFiltered: sorted,
    pagination: {
      page: safePage,
      limit: filters.limit,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1,
    },
  };
}
