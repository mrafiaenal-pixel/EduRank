import rawSchools from "@/data/schools.json";
import { buildExpandedDataset } from "@/data/dataset-builder";
import { buildRankedSchools } from "@/lib/ranking";
import { computeAvailableProvinces } from "@/lib/statistics";
import type { School, SchoolSeed } from "@/types/school";

export const VERIFIED_SEED_SCHOOLS: SchoolSeed[] = rawSchools as SchoolSeed[];

export const ALL_SCHOOL_SEEDS: SchoolSeed[] = buildExpandedDataset(
  VERIFIED_SEED_SCHOOLS
);

/**
 * 4,000 normalized and dynamically ranked schools:
 * - 1,000 SMA
 * - 1,000 SMK
 * - 1,000 MAN / MA
 * - 1,000 SMP / MTs (strictly separated from upper secondary rankings)
 */
export const RANKED_SCHOOLS: School[] = buildRankedSchools(ALL_SCHOOL_SEEDS);

export const AVAILABLE_PROVINCES: string[] =
  computeAvailableProvinces(RANKED_SCHOOLS);

export function getSchoolByNpsn(npsn: string): School | undefined {
  const normalized = npsn.trim().toLowerCase();
  return RANKED_SCHOOLS.find(
    (school) => school.npsn.toLowerCase() === normalized
  );
}

export function getSchoolsByNpsnList(npsnList: string[]): School[] {
  const seen = new Set<string>();
  const result: School[] = [];
  for (const npsn of npsnList) {
    const found = getSchoolByNpsn(npsn);
    if (found && !seen.has(found.npsn)) {
      seen.add(found.npsn);
      result.push(found);
    }
  }
  return result;
}
