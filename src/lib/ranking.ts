import { CATEGORIES } from "@/lib/constants";
import { normalizeSchoolSeed } from "@/lib/normalization";
import type { CategoryId, EducationTier, School, SchoolSeed } from "@/types/school";

export function compareSchoolsForRanking(a: School, b: School): number {
  const scoreA = a.mainScore ?? -1;
  const scoreB = b.mainScore ?? -1;
  if (scoreB !== scoreA) return scoreB - scoreA;

  const ptnA = a.ptnIndex ?? -1;
  const ptnB = b.ptnIndex ?? -1;
  if (ptnB !== ptnA) return ptnB - ptnA;

  const utbkA = a.rawUtbkScore ?? -1;
  const utbkB = b.rawUtbkScore ?? -1;
  if (utbkB !== utbkA) return utbkB - utbkA;

  return a.name.localeCompare(b.name, "id");
}

function compareSchoolsForPtnRanking(a: School, b: School): number {
  const ptnA = a.ptnIndex ?? -1;
  const ptnB = b.ptnIndex ?? -1;
  if (ptnB !== ptnA) return ptnB - ptnA;

  return compareSchoolsForRanking(a, b);
}

/**
 * Normalizes seed records and computes deterministic tier-separated national & provincial rankings.
 * Upper secondary (SMA/SMK/MA) and junior secondary (SMP/MTs) are ranked strictly separately.
 */
export function buildRankedSchools(seeds: SchoolSeed[]): School[] {
  const normalized = seeds.map(normalizeSchoolSeed);

  const nationalRankMap = new Map<string, number>();
  const provinceRankMap = new Map<string, number>();

  const tiers: EducationTier[] = ["menengah", "dasar"];

  for (const tier of tiers) {
    const tierRankable = normalized
      .filter(
        (school) =>
          school.tier === tier &&
          school.hasSufficientData &&
          school.mainScore !== null
      )
      .sort(compareSchoolsForRanking);

    tierRankable.forEach((school, index) => {
      nationalRankMap.set(school.id, index + 1);
    });

    const byProvince = new Map<string, School[]>();
    for (const school of tierRankable) {
      const list = byProvince.get(school.province) ?? [];
      list.push(school);
      byProvince.set(school.province, list);
    }

    for (const [, list] of byProvince) {
      list.sort(compareSchoolsForRanking).forEach((school, index) => {
        provinceRankMap.set(school.id, index + 1);
      });
    }
  }

  return normalized.map((school) => ({
    ...school,
    nationalRank: nationalRankMap.get(school.id) ?? null,
    provinceRank: provinceRankMap.get(school.id) ?? null,
    categoryRank: nationalRankMap.get(school.id) ?? null,
  }));
}

export function matchesCategory(school: School, category: CategoryId): boolean {
  const def = CATEGORIES.find((c) => c.id === category);
  if (!def) return true;

  if (!def.levels.includes(school.level)) {
    return false;
  }

  if (def.requiresPtnIndex) {
    return school.ptnIndex !== null;
  }

  return true;
}

/**
 * Filters by category, enforces Top 1000 cap where configured, and recomputes categoryRank.
 */
export function getSchoolsByCategory(
  schools: School[],
  category: CategoryId
): School[] {
  const def = CATEGORIES.find((c) => c.id === category);
  const filtered = schools.filter((school) => matchesCategory(school, category));
  const comparator =
    category === "indeks-ptn"
      ? compareSchoolsForPtnRanking
      : compareSchoolsForRanking;

  const rankable = filtered
    .filter((school) =>
      category === "indeks-ptn"
        ? school.ptnIndex !== null
        : school.hasSufficientData && school.mainScore !== null
    )
    .sort(comparator);

  const unrankable =
    category === "menengah" || category === "indeks-ptn"
      ? []
      : filtered.filter(
          (school) => !(school.hasSufficientData && school.mainScore !== null)
        );

  const maxCap = def?.maxRankedEntries ?? 1000;
  const combined = [...rankable, ...unrankable].slice(0, maxCap);

  const categoryRankMap = new Map<string, number>();
  rankable.slice(0, maxCap).forEach((school, index) => {
    categoryRankMap.set(school.id, index + 1);
  });

  return combined.map((school) => ({
    ...school,
    categoryRank: categoryRankMap.get(school.id) ?? null,
  }));
}
