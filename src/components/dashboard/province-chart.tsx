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
import type { ProvinceStat } from "@/types/school";

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: ProvinceStat;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}

function ProvinceTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;

  return (
    <div className="rounded-sm border border-border bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{label}</p>
      <div className="mt-1 space-y-0.5 font-mono tabular-nums">
        {payload.map((entry) => (
          <p key={entry.name} className="text-secondary">
            {entry.name}:{" "}
            <span className="font-semibold text-foreground">{entry.value}</span>
          </p>
        ))}
        {row && row.averageScore !== null ? (
          <p className="border-t border-border pt-1 text-[11px] text-muted">
            Rata-rata Skor: {row.averageScore.toFixed(2)}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function ProvinceTotalChart({ data }: { data: ProvinceStat[] }) {
  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 16, left: -12, bottom: 52 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border-subtle)"
          />
          <XAxis
            dataKey="province"
            tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
            angle={-35}
            textAnchor="end"
            interval={0}
            height={68}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
          />
          <Tooltip content={<ProvinceTooltip />} />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            dataKey="total"
            name="Jumlah Sekolah (Dataset)"
            fill="var(--accent)"
            radius={[2, 2, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusComparisonChart({ data }: { data: ProvinceStat[] }) {
  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 16, left: -12, bottom: 52 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border-subtle)"
          />
          <XAxis
            dataKey="province"
            tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
            angle={-35}
            textAnchor="end"
            interval={0}
            height={68}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
          />
          <Tooltip content={<ProvinceTooltip />} />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            dataKey="negeri"
            name="Sekolah Negeri"
            stackId="status"
            fill="var(--accent)"
          />
          <Bar
            dataKey="swasta"
            name="Sekolah Swasta"
            stackId="status"
            fill="var(--text-secondary)"
            radius={[2, 2, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
