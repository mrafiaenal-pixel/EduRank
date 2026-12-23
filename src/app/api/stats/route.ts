import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { RANKED_SCHOOLS } from "@/data/schools";
import { normalizeCategoryParam } from "@/lib/filters";
import { computeStats } from "@/lib/statistics";

const statsQuerySchema = z.object({
  category: z
    .enum([
      "all",
      "menengah",
      "umum",
      "sma",
      "smk",
      "man-ma",
      "smp-mts",
      "indeks-ptn",
    ])
    .default("all"),
});

export async function GET(request: NextRequest) {
  try {
    const rawCat = request.nextUrl.searchParams.get("category") ?? undefined;
    const parsed = statsQuerySchema.safeParse({ category: rawCat });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Kategori statistik tidak valid." },
        { status: 400 }
      );
    }

    const cat = parsed.data.category;
    const stats = computeStats(
      RANKED_SCHOOLS,
      cat === "all" ? undefined : normalizeCategoryParam(cat)
    );
    return NextResponse.json(stats, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghitung statistik distribusi sekolah." },
      { status: 500 }
    );
  }
}
