import { CATEGORIES, DATA_REFERENCE_YEAR, SCHOOL_LEVELS } from "@/lib/constants";
import { compareSchoolsForRanking, getSchoolsByCategory } from "@/lib/ranking";
import type {
  CategoryId,
  LevelStat,
  ProvinceStat,
  School,
  StatsApiResponse,
} from "@/types/school";

export function computeAvailableProvinces(schools: School[]): string[] {
  return Array.from(new Set(schools.map((s) => s.province))).sort((a, b) =>
    a.localeCompare(b, "id")
  );
}

export function computeStats(
  schools: School[],
  categoryFilter?: CategoryId
): StatsApiResponse {
  const scoped = categoryFilter
    ? getSchoolsByCategory(schools, categoryFilter)
    : schools;

  const totalSchools = scoped.length;
  const rankedSchools = scoped.filter((s) => s.hasSufficientData).length;
  const verifiedSchools = scoped.filter((s) => !s.isSimulated).length;
  const simulatedSchools = scoped.filter((s) => s.isSimulated).length;
  const provincesSet = new Set(scoped.map((s) => s.province));

  let negeri = 0;
  let swasta = 0;
  const levelCounts = new Map<string, number>();
  const provinceMap = new Map<
    string,
    {
      total: number;
      negeri: number;
      swasta: number;
      scores: number[];
      schools: School[];
    }
  >();

  for (const school of scoped) {
    if (school.status === "negeri") negeri += 1;
    else swasta += 1;

    levelCounts.set(school.level, (levelCounts.get(school.level) ?? 0) + 1);

    const existing = provinceMap.get(school.province) ?? {
      total: 0,
      negeri: 0,
      swasta: 0,
      scores: [],
      schools: [],
    };
    existing.total += 1;
    if (school.status === "negeri") existing.negeri += 1;
    else existing.swasta += 1;
    if (school.mainScore !== null) existing.scores.push(school.mainScore);
    existing.schools.push(school);
    provinceMap.set(school.province, existing);
  }

  const levelDistribution: LevelStat[] = SCHOOL_LEVELS.map((level) => {
    const count = levelCounts.get(level) ?? 0;
    return {
      level,
      count,
      percentage:
        totalSchools > 0 ? Number(((count / totalSchools) * 100).toFixed(1)) : 0,
    };
  });

  const provinceStats: ProvinceStat[] = Array.from(provinceMap.entries())
    .map(([province, data]) => {
      const topSchools = [...data.schools]
        .filter((s) => s.mainScore !== null)
        .sort(compareSchoolsForRanking)
        .slice(0, 5)
        .map((s) => ({
          npsn: s.npsn,
          name: s.name,
          level: s.level,
          mainScore: s.mainScore,
          nationalRank: s.nationalRank,
        }));

      return {
        province,
        total: data.total,
        negeri: data.negeri,
        swasta: data.swasta,
        averageScore:
          data.scores.length > 0
            ? Number(
                (
                  data.scores.reduce((sum, val) => sum + val, 0) /
                  data.scores.length
                ).toFixed(2)
              )
            : null,
        topSchools,
      };
    })
    .sort(
      (a, b) => b.total - a.total || a.province.localeCompare(b.province, "id")
    );

  const upperSecondaryRanked = schools
    .filter((s) => s.tier === "menengah" && s.nationalRank !== null)
    .sort((a, b) => (a.nationalRank ?? 9999) - (b.nationalRank ?? 9999));

  const juniorRanked = schools
    .filter((s) => s.tier === "dasar" && s.nationalRank !== null)
    .sort((a, b) => (a.nationalRank ?? 9999) - (b.nationalRank ?? 9999));

  const topNationalSchool = upperSecondaryRanked[0] ?? null;
  const topJuniorSchool = juniorRanked[0] ?? null;

  const highestScoreSchool =
    [...scoped]
      .filter((s) => s.mainScore !== null)
      .sort((a, b) => (b.mainScore ?? -1) - (a.mainScore ?? -1))[0] ?? null;

  const mostRepresentedProvince =
    provinceStats.length > 0
      ? { province: provinceStats[0].province, count: provinceStats[0].total }
      : null;

  const categoryCounts = {} as Record<CategoryId, number>;
  for (const cat of CATEGORIES) {
    categoryCounts[cat.id] = getSchoolsByCategory(schools, cat.id).length;
  }

  return {
    totalSchools,
    rankedSchools,
    verifiedSchools,
    simulatedSchools,
    totalProvinces: provincesSet.size,
    totalCategories: CATEGORIES.length,
    referenceYear: DATA_REFERENCE_YEAR,
    statusDistribution: { negeri, swasta },
    levelDistribution,
    provinceStats,
    topNationalSchool,
    topJuniorSchool,
    highestScoreSchool,
    mostRepresentedProvince,
    categoryCounts,
  };
}
