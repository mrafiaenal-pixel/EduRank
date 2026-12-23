export type SchoolLevel = "SMA" | "SMK" | "MA" | "SMP" | "MTs";

export type EducationTier = "menengah" | "dasar";

export type SchoolStatus = "negeri" | "swasta";

export type Accreditation = "A" | "B" | "C" | null;

export type DataQuality = "official" | "historical" | "estimated" | "unavailable";

export type DataSourceFilter = "all" | "verified" | "simulated";

export type CategoryId =
  | "menengah"
  | "sma"
  | "smk"
  | "man-ma"
  | "smp-mts"
  | "indeks-ptn";

export type SortOption = "rank-asc" | "score-desc" | "ptn-desc" | "name-asc";

export interface RankingHistoryPoint {
  year: number;
  nationalRank: number | null;
  score: number | null;
  source: string;
  dataQuality: DataQuality;
}

export interface OfficialReferenceLink {
  label: string;
  url: string;
}

export interface SchoolSeed {
  id: string;
  npsn: string;
  name: string;
  level: SchoolLevel;
  status: SchoolStatus;
  province: string;
  city: string;
  address: string | null;
  accreditation: Accreditation;
  rawUtbkScore: number | null;
  ltmpt2022Rank: number | null;
  ptnIndex: number | null;
  academicIndex: number | null;
  dataYear: number;
  source: string;
  dataQuality: DataQuality;
  isSimulated: boolean;
  overview: string;
  strengths: string[];
  vocationalMajors?: string[];
  industryPartners?: string[];
  ptnNotes: string | null;
  rankingHistory: RankingHistoryPoint[];
  officialLinks: OfficialReferenceLink[];
}

export interface School extends SchoolSeed {
  tier: EducationTier;
  mainScore: number | null;
  normalizedAcademicScore: number | null;
  accreditationScore: number | null;
  nationalRank: number | null;
  provinceRank: number | null;
  categoryRank: number | null;
  hasSufficientData: boolean;
}

export interface SchoolFilterParams {
  category: CategoryId;
  q: string;
  province: string;
  status: SchoolStatus | "all";
  level: SchoolLevel | "all";
  accreditation: "A" | "B" | "C" | "all";
  dataSource: DataSourceFilter;
  minScore: number | null;
  maxScore: number | null;
  sort: SortOption;
  page: number;
  limit: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface SchoolsApiResponse {
  data: School[];
  pagination: PaginationMeta;
  total: number;
  filters: SchoolFilterParams;
  availableProvinces: string[];
  summary: {
    topSchool: School | null;
    topThree: School[];
    highestScore: number | null;
    averageScore: number | null;
    mostRepresentedProvince: {
      province: string;
      count: number;
    } | null;
  };
}

export interface ProvinceStat {
  province: string;
  total: number;
  negeri: number;
  swasta: number;
  averageScore: number | null;
  topSchools: {
    npsn: string;
    name: string;
    level: SchoolLevel;
    mainScore: number | null;
    nationalRank: number | null;
  }[];
}

export interface LevelStat {
  level: SchoolLevel;
  count: number;
  percentage: number;
}

export interface StatsApiResponse {
  totalSchools: number;
  rankedSchools: number;
  verifiedSchools: number;
  simulatedSchools: number;
  totalProvinces: number;
  totalCategories: number;
  referenceYear: number;
  statusDistribution: {
    negeri: number;
    swasta: number;
  };
  levelDistribution: LevelStat[];
  provinceStats: ProvinceStat[];
  topNationalSchool: School | null;
  topJuniorSchool: School | null;
  highestScoreSchool: School | null;
  mostRepresentedProvince: {
    province: string;
    count: number;
  } | null;
  categoryCounts: Record<CategoryId, number>;
}
