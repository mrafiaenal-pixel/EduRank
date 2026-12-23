import { NextRequest, NextResponse } from "next/server";
import {
  AVAILABLE_PROVINCES,
  getSchoolsByNpsnList,
  RANKED_SCHOOLS,
} from "@/data/schools";
import {
  filterAndPaginateSchools,
  normalizeCategoryParam,
  schoolQuerySchema,
} from "@/lib/filters";
import { unslugifyProvince } from "@/lib/utils";
import type {
  DataSourceFilter,
  SchoolsApiResponse,
  SortOption,
} from "@/types/school";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;

    // Optional batch lookup by NPSN list (used by CompareProvider & /bandingkan)
    const npsnListParam = sp.get("npsnList");
    if (npsnListParam !== null) {
      const codes = npsnListParam
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
        .slice(0, 10);
      const schools = getSchoolsByNpsnList(codes);
      return NextResponse.json({ data: schools }, { status: 200 });
    }

    const raw: Record<string, string | undefined> = {
      category: sp.get("category") ?? sp.get("tab") ?? undefined,
      q: sp.get("q") ?? undefined,
      province: sp.get("province") ?? undefined,
      status: sp.get("status") ?? undefined,
      level: sp.get("level") ?? undefined,
      accreditation: sp.get("accreditation") ?? undefined,
      dataSource: sp.get("dataSource") ?? undefined,
      minScore: sp.get("minScore") ?? undefined,
      maxScore: sp.get("maxScore") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    };

    const cleanRaw = Object.fromEntries(
      Object.entries(raw).filter(([, value]) => value !== undefined)
    );

    const parsed = schoolQuerySchema.safeParse(cleanRaw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Parameter query tidak valid.",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const validated = parsed.data;
    const resolvedProvince =
      validated.province === "all"
        ? "all"
        : unslugifyProvince(validated.province, AVAILABLE_PROVINCES);

    const filters = {
      category: normalizeCategoryParam(validated.category),
      q: validated.q,
      province: resolvedProvince,
      status: validated.status,
      level: validated.level,
      accreditation: validated.accreditation,
      dataSource: validated.dataSource as DataSourceFilter,
      minScore: validated.minScore,
      maxScore: validated.maxScore,
      sort: validated.sort as SortOption,
      page: validated.page,
      limit: validated.limit,
    };

    const { items, filteredTotal, pagination, allFiltered } =
      filterAndPaginateSchools(RANKED_SCHOOLS, filters);

    const rankedFiltered = allFiltered.filter((s) => s.mainScore !== null);
    const topSchool = rankedFiltered[0] ?? null;
    const topThree = rankedFiltered.slice(0, 3);
    const highestScore =
      rankedFiltered.length > 0
        ? Math.max(...rankedFiltered.map((s) => s.mainScore ?? 0))
        : null;
    const averageScore =
      rankedFiltered.length > 0
        ? Number(
            (
              rankedFiltered.reduce((sum, s) => sum + (s.mainScore ?? 0), 0) /
              rankedFiltered.length
            ).toFixed(2)
          )
        : null;

    const provinceFreq = new Map<string, number>();
    for (const s of allFiltered) {
      provinceFreq.set(s.province, (provinceFreq.get(s.province) ?? 0) + 1);
    }
    const topProvEntry = Array.from(provinceFreq.entries()).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const payload: SchoolsApiResponse = {
      data: items,
      pagination,
      total: filteredTotal,
      filters,
      availableProvinces: AVAILABLE_PROVINCES,
      summary: {
        topSchool,
        topThree,
        highestScore,
        averageScore,
        mostRepresentedProvince: topProvEntry
          ? { province: topProvEntry[0], count: topProvEntry[1] }
          : null,
      },
    };

    return NextResponse.json(payload, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan internal saat memuat data sekolah." },
      { status: 500 }
    );
  }
}
