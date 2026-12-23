import { NextRequest, NextResponse } from "next/server";
import { getSchoolByNpsn } from "@/data/schools";
import { npsnParamSchema } from "@/lib/filters";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ npsn: string }> }
) {
  try {
    const { npsn } = await context.params;
    const parsed = npsnParamSchema.safeParse(npsn);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Parameter NPSN tidak valid.",
          message:
            parsed.error.issues[0]?.message ??
            "Format NPSN harus 8 digit angka atau kode simulasi SIM-XXX.",
        },
        { status: 400 }
      );
    }

    const school = getSchoolByNpsn(parsed.data);
    if (!school) {
      return NextResponse.json(
        {
          error: "Sekolah tidak ditemukan.",
          npsn: parsed.data,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: school }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan internal saat mengambil detail sekolah." },
      { status: 500 }
    );
  }
}
