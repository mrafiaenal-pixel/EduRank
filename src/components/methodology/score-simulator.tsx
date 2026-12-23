"use client";

import * as React from "react";
import { Select } from "@/components/ui/select";
import {
  accreditationToScore,
  computeNormalizedMainScore,
  normalizeUtbkToHundred,
} from "@/lib/normalization";
import type { Accreditation, SchoolLevel, SchoolSeed } from "@/types/school";

type SimulatorMode = "utbk" | "non-utbk" | "smp";

export function ScoreSimulator() {
  const [mode, setMode] = React.useState<SimulatorMode>("utbk");
  const [utbk, setUtbk] = React.useState(610);
  const [academicIdx, setAcademicIdx] = React.useState(78);
  const [ptnIdx, setPtnIdx] = React.useState(82);
  const [accreditation, setAccreditation] = React.useState<"A" | "B" | "C" | "null">("A");

  const level: SchoolLevel = mode === "smp" ? "SMP" : "SMA";
  const resolvedAcc: Accreditation =
    accreditation === "null" ? null : accreditation;

  const mockSeed: SchoolSeed = {
    id: "sim-calc",
    npsn: "SIM-CALC",
    name: "Simulasi",
    level,
    status: "negeri",
    province: "DKI Jakarta",
    city: "Jakarta",
    address: null,
    accreditation: resolvedAcc,
    rawUtbkScore: mode === "utbk" ? utbk : null,
    ltmpt2022Rank: null,
    ptnIndex: mode === "smp" ? null : ptnIdx,
    academicIndex: mode === "utbk" ? null : academicIdx,
    dataYear: 2025,
    source: "Simulator",
    dataQuality: "estimated",
    isSimulated: true,
    overview: "",
    strengths: [],
    ptnNotes: null,
    rankingHistory: [],
    officialLinks: [],
  };

  const result = computeNormalizedMainScore(mockSeed);
  const utbkNorm = mode === "utbk" ? normalizeUtbkToHundred(utbk) : null;
  const accScore = accreditationToScore(resolvedAcc);

  return (
    <div className="rounded-sm border border-border bg-surface p-5">
      <div className="flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            Simulator Kalkulasi Skor EduRank ID
          </h3>
          <p className="text-xs text-secondary">
            Uji langsung bagaimana normalisasi dan bobot indikator menghitung
            Skor Utama (0–100).
          </p>
        </div>
        <Select
          aria-label="Pilih skema metodologi"
          value={mode}
          onChange={(e) => setMode(e.target.value as SimulatorMode)}
          options={[
            { value: "utbk", label: "SMA/SMK/MA (Dengan UTBK)" },
            { value: "non-utbk", label: "SMA/SMK/MA (Tanpa UTBK)" },
            { value: "smp", label: "SMP / MTs (Terpisah)" },
          ]}
        />
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-7">
          {mode === "utbk" ? (
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-utbk" className="font-medium text-foreground">
                  Nilai Rerata UTBK (400 – 680)
                </label>
                <span className="font-mono font-semibold text-accent tabular-nums">
                  {utbk.toFixed(1)} → Norm: {utbkNorm?.toFixed(2)}
                </span>
              </div>
              <input
                id="sim-utbk"
                type="range"
                min={420}
                max={675}
                step={0.5}
                value={utbk}
                onChange={(e) => setUtbk(Number(e.target.value))}
                className="mt-2 w-full accent-accent cursor-pointer"
              />
            </div>
          ) : (
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-acad" className="font-medium text-foreground">
                  Indeks Akademik Jenjang (0 – 100)
                </label>
                <span className="font-mono font-semibold text-accent tabular-nums">
                  {academicIdx.toFixed(1)}
                </span>
              </div>
              <input
                id="sim-acad"
                type="range"
                min={35}
                max={95}
                step={0.5}
                value={academicIdx}
                onChange={(e) => setAcademicIdx(Number(e.target.value))}
                className="mt-2 w-full accent-accent cursor-pointer"
              />
            </div>
          )}

          {mode !== "smp" ? (
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-ptn" className="font-medium text-foreground">
                  Indeks Kesiapan PTN (0 – 100)
                </label>
                <span className="font-mono font-semibold text-accent tabular-nums">
                  {ptnIdx.toFixed(1)}
                </span>
              </div>
              <input
                id="sim-ptn"
                type="range"
                min={30}
                max={98}
                step={0.5}
                value={ptnIdx}
                onChange={(e) => setPtnIdx(Number(e.target.value))}
                className="mt-2 w-full accent-accent cursor-pointer"
              />
            </div>
          ) : (
            <p className="rounded-sm border border-border bg-subtle/60 px-3 py-2 text-xs text-secondary">
              Pada jenjang SMP / MTs, komponen Indeks PTN bernilai{" "}
              <code className="font-mono text-foreground">null</code> dan tidak
              digabungkan dengan metodologi SMA.
            </p>
          )}

          <div>
            <Select
              label="Status Akreditasi"
              value={accreditation}
              onChange={(e) =>
                setAccreditation(e.target.value as "A" | "B" | "C" | "null")
              }
              options={[
                { value: "A", label: "Akreditasi A (Konversi: 96)" },
                { value: "B", label: "Akreditasi B (Konversi: 80)" },
                { value: "C", label: "Akreditasi C (Konversi: 64)" },
                { value: "null", label: "Tidak Tersedia (null — bobot disesuaikan)" },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-sm border border-border bg-subtle/50 p-4 md:col-span-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Hasil Skor Utama
            </p>
            <p className="mt-2 font-mono text-4xl font-bold tracking-tight text-foreground tabular-nums">
              {result.mainScore !== null ? result.mainScore.toFixed(2) : "—"}
            </p>
            <p className="mt-1 text-xs text-secondary">
              Skala terstandar 0–100 ({mode === "smp" ? "Jenjang SMP/MTs" : "Jenjang SMA/SMK/MA"})
            </p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-secondary">
            <div className="flex justify-between font-mono tabular-nums">
              <span>Akademik Norm.:</span>
              <span className="text-foreground">
                {result.normalizedAcademicScore?.toFixed(2) ?? "null"}
              </span>
            </div>
            {mode !== "smp" ? (
              <div className="flex justify-between font-mono tabular-nums">
                <span>Indeks PTN:</span>
                <span className="text-foreground">{ptnIdx.toFixed(1)}</span>
              </div>
            ) : null}
            <div className="flex justify-between font-mono tabular-nums">
              <span>Akreditasi:</span>
              <span className="text-foreground">{accScore ?? "null"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
