"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface BenchmarkPoint {
  metric: string;
  school: number | null;
  levelAverage: number | null;
  provinceAverage: number | null;
}

interface CustomTooltipItem {
  name?: string;
  value?: number | null;
}

function BenchmarkTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-sm border border-border bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{label}</p>
      <div className="mt-1 space-y-0.5 font-mono tabular-nums">
        {payload.map((entry) => (
          <p key={entry.name} className="text-secondary">
            {entry.name}:{" "}
            <span className="font-semibold text-foreground">
              {entry.value !== null && entry.value !== undefined
                ? Number(entry.value).toFixed(2)
                : "Data tidak tersedia"}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

export function SchoolIndicatorChart({
  schoolName,
  levelLabel,
  provinceName,
  data,
}: {
  schoolName: string;
  levelLabel: string;
  provinceName: string;
  data: BenchmarkPoint[];
}) {
  const hasAnySchoolScore = data.some((d) => d.school !== null);

  if (!hasAnySchoolScore) {
    return (
      <div className="rounded-sm border border-border bg-subtle/50 p-4 text-xs text-secondary">
        Grafik komparasi tolok ukur tidak ditampilkan karena indikator numerik
        sekolah ini belum tersedia.
      </div>
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 16, left: -12, bottom: 10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border-subtle)"
          />
          <XAxis
            dataKey="metric"
            tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
          />
          <Tooltip content={<BenchmarkTooltip />} />
          <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
          <Bar
            dataKey="school"
            name={schoolName}
            fill="var(--accent)"
            radius={[2, 2, 0, 0]}
          />
          <Bar
            dataKey="provinceAverage"
            name={`Rerata ${provinceName}`}
            fill="#52525b"
            radius={[2, 2, 0, 0]}
          />
          <Bar
            dataKey="levelAverage"
            name={`Rerata ${levelLabel} Nasional`}
            fill="#a1a1aa"
            radius={[2, 2, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
