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
import type { School } from "@/types/school";

const BAR_COLORS = ["#2b5b84", "#52525b", "#15803d"];

interface ChartRow {
  metric: string;
  [schoolKey: string]: string | number | null;
}

interface CustomTooltipPayload {
  name?: string;
  value?: number | null;
  color?: string;
}

function CompareTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipPayload[];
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

export function CompareChart({ schools }: { schools: School[] }) {
  const data: ChartRow[] = [
    {
      metric: "Skor Utama",
      ...Object.fromEntries(
        schools.map((s) => [s.npsn, s.mainScore ?? null])
      ),
    },
    {
      metric: "Akademik Norm.",
      ...Object.fromEntries(
        schools.map((s) => [s.npsn, s.normalizedAcademicScore ?? null])
      ),
    },
    {
      metric: "Indeks PTN",
      ...Object.fromEntries(schools.map((s) => [s.npsn, s.ptnIndex ?? null])),
    },
    {
      metric: "Akreditasi",
      ...Object.fromEntries(
        schools.map((s) => [s.npsn, s.accreditationScore ?? null])
      ),
    },
  ];

  return (
    <div className="h-[280px] w-full">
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
            tick={{ fontSize: 12, fill: "var(--text-secondary)" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
          />
          <Tooltip content={<CompareTooltip />} />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          {schools.map((school, idx) => (
            <Bar
              key={school.npsn}
              dataKey={school.npsn}
              name={school.name}
              fill={BAR_COLORS[idx % BAR_COLORS.length]}
              radius={[2, 2, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
