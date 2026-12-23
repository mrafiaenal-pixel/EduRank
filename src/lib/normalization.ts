import { INDICATOR_WEIGHTS } from "@/lib/constants";
import type {
  Accreditation,
  DataQuality,
  EducationTier,
  School,
  SchoolLevel,
  SchoolSeed,
  SchoolStatus,
} from "@/types/school";

const UTBK_MIN_BOUND = 400;
const UTBK_MAX_BOUND = 680;

export function getEducationTier(level: SchoolLevel): EducationTier {
  return level === "SMP" || level === "MTs" ? "dasar" : "menengah";
}

export function accreditationToScore(accreditation: Accreditation): number | null {
  switch (accreditation) {
    case "A":
      return 96;
    case "B":
      return 80;
    case "C":
      return 64;
    default:
      return null;
  }
}

export function normalizeUtbkToHundred(rawUtbkScore: number | null): number | null {
  if (rawUtbkScore === null || Number.isNaN(rawUtbkScore)) {
    return null;
  }
  const normalized =
    ((rawUtbkScore - UTBK_MIN_BOUND) / (UTBK_MAX_BOUND - UTBK_MIN_BOUND)) * 100;
  return Number(Math.max(0, Math.min(100, normalized)).toFixed(2));
}

export function computeNormalizedMainScore(seed: SchoolSeed): {
  mainScore: number | null;
  normalizedAcademicScore: number | null;
  accreditationScore: number | null;
  hasSufficientData: boolean;
} {
  const accreditationScore = accreditationToScore(seed.accreditation);
  const isJunior = seed.level === "SMP" || seed.level === "MTs";

  if (isJunior) {
    if (seed.academicIndex === null) {
      return {
        mainScore: null,
        normalizedAcademicScore: null,
        accreditationScore,
        hasSufficientData: false,
      };
    }

    const academicVal = Number(seed.academicIndex.toFixed(2));

    if (accreditationScore !== null) {
      const score =
        academicVal * INDICATOR_WEIGHTS.juniorSecondary.academicIndex +
        accreditationScore * INDICATOR_WEIGHTS.juniorSecondary.accreditation;
      return {
        mainScore: Number(score.toFixed(2)),
        normalizedAcademicScore: academicVal,
        accreditationScore,
        hasSufficientData: true,
      };
    }

    return {
      mainScore: academicVal,
      normalizedAcademicScore: academicVal,
      accreditationScore: null,
      hasSufficientData: true,
    };
  }

  const utbkNormalized = normalizeUtbkToHundred(seed.rawUtbkScore);
  const academicComponent = utbkNormalized ?? seed.academicIndex;

  if (academicComponent === null) {
    return {
      mainScore: null,
      normalizedAcademicScore: null,
      accreditationScore,
      hasSufficientData: false,
    };
  }

  const normalizedAcademicScore = Number(academicComponent.toFixed(2));

  if (utbkNormalized !== null) {
    const weights = INDICATOR_WEIGHTS.secondaryWithUtbk;
    if (seed.ptnIndex !== null && accreditationScore !== null) {
      const score =
        utbkNormalized * weights.normalizedAcademic +
        seed.ptnIndex * weights.ptnReadiness +
        accreditationScore * weights.accreditation;
      return {
        mainScore: Number(score.toFixed(2)),
        normalizedAcademicScore,
        accreditationScore,
        hasSufficientData: true,
      };
    }
    if (seed.ptnIndex !== null) {
      const score = utbkNormalized * 0.65 + seed.ptnIndex * 0.35;
      return {
        mainScore: Number(score.toFixed(2)),
        normalizedAcademicScore,
        accreditationScore,
        hasSufficientData: true,
      };
    }
    if (accreditationScore !== null) {
      const score = utbkNormalized * 0.78 + accreditationScore * 0.22;
      return {
        mainScore: Number(score.toFixed(2)),
        normalizedAcademicScore,
        accreditationScore,
        hasSufficientData: true,
      };
    }
    return {
      mainScore: normalizedAcademicScore,
      normalizedAcademicScore,
      accreditationScore: null,
      hasSufficientData: true,
    };
  }

  // Secondary school without UTBK, using documented/estimated academicIndex
  const fallbackWeights = INDICATOR_WEIGHTS.secondaryWithoutUtbk;
  if (seed.ptnIndex !== null && accreditationScore !== null) {
    const score =
      academicComponent * fallbackWeights.academicIndex +
      seed.ptnIndex * fallbackWeights.ptnReadiness +
      accreditationScore * fallbackWeights.accreditation;
    return {
      mainScore: Number(score.toFixed(2)),
      normalizedAcademicScore,
      accreditationScore,
      hasSufficientData: true,
    };
  }

  if (accreditationScore !== null) {
    const score = academicComponent * 0.75 + accreditationScore * 0.25;
    return {
      mainScore: Number(score.toFixed(2)),
      normalizedAcademicScore,
      accreditationScore,
      hasSufficientData: true,
    };
  }

  return {
    mainScore: normalizedAcademicScore,
    normalizedAcademicScore,
    accreditationScore: null,
    hasSufficientData: true,
  };
}

export function normalizeSchoolSeed(seed: SchoolSeed): School {
  const {
    mainScore,
    normalizedAcademicScore,
    accreditationScore,
    hasSufficientData,
  } = computeNormalizedMainScore(seed);

  return {
    ...seed,
    tier: getEducationTier(seed.level),
    mainScore,
    normalizedAcademicScore,
    accreditationScore,
    nationalRank: null,
    provinceRank: null,
    categoryRank: null,
    hasSufficientData,
  };
}

export function normalizeExternalJsonRecords(
  records: Record<string, unknown>[]
): SchoolSeed[] {
  return records
    .filter((row) => typeof row.npsn === "string" && typeof row.name === "string")
    .map((row, idx) => {
      const level = parseLevel(String(row.level ?? "SMA"));
      const status = parseStatus(String(row.status ?? "negeri"));
      const accreditation = parseAccreditation(row.accreditation);
      const dataQuality = parseDataQuality(String(row.dataQuality ?? "estimated"));
      const isSimulated = Boolean(row.isSimulated ?? dataQuality === "estimated");

      return {
        id: String(row.id ?? `ext-${idx + 1}`),
        npsn: String(row.npsn).trim(),
        name: String(row.name).trim(),
        level,
        status,
        province: String(row.province ?? "DKI Jakarta").trim(),
        city: String(row.city ?? "Jakarta").trim(),
        address: typeof row.address === "string" ? row.address.trim() : null,
        accreditation,
        rawUtbkScore: toNullableNumber(row.rawUtbkScore),
        ltmpt2022Rank: toNullableNumber(row.ltmpt2022Rank),
        ptnIndex: toNullableNumber(row.ptnIndex),
        academicIndex: toNullableNumber(row.academicIndex),
        dataYear: Number(row.dataYear ?? 2025),
        source: String(row.source ?? "Dataset Impor"),
        dataQuality,
        isSimulated,
        overview: String(
          row.overview ??
            `${String(row.name)} merupakan satuan pendidikan jenjang ${level}.`
        ),
        strengths: Array.isArray(row.strengths)
          ? row.strengths.filter((item): item is string => typeof item === "string")
          : [],
        ptnNotes: typeof row.ptnNotes === "string" ? row.ptnNotes : null,
        rankingHistory: [],
        officialLinks: [],
      };
    });
}

export function parseCsvToSchoolSeeds(csvText: string): SchoolSeed[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.trim());
  const rows: Record<string, unknown>[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const values = splitCsvLine(lines[i]);
    const record: Record<string, unknown> = {};
    headers.forEach((header, colIdx) => {
      record[header] = values[colIdx] ?? "";
    });
    rows.push(record);
  }

  return normalizeExternalJsonRecords(rows);
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function toNullableNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function parseLevel(raw: string): SchoolLevel {
  const upper = raw.trim().toUpperCase();
  if (upper === "SMK") return "SMK";
  if (upper === "MA" || upper === "MAN") return "MA";
  if (upper === "SMP") return "SMP";
  if (upper === "MTS") return "MTs";
  return "SMA";
}

function parseStatus(raw: string): SchoolStatus {
  return raw.trim().toLowerCase() === "swasta" ? "swasta" : "negeri";
}

function parseAccreditation(raw: unknown): Accreditation {
  if (typeof raw !== "string") return null;
  const upper = raw.trim().toUpperCase();
  if (upper === "A" || upper === "B" || upper === "C") return upper;
  return null;
}

function parseDataQuality(raw: string): DataQuality {
  const lower = raw.trim().toLowerCase();
  if (lower === "official") return "official";
  if (lower === "historical") return "historical";
  if (lower === "unavailable") return "unavailable";
  return "estimated";
}
