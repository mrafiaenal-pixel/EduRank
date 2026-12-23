"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { LevelStat } from "@/types/school";

const LEVEL_COLORS: Record<string, string> = {
  SMA: "#2b5b84",
  SMK: "#52525b",
  MA: "#15803d",
  SMP: "#71717a",
  MTs: "#b45309",
};

interface LevelTooltipProps {
  active?: boolean;
  payload?: { payload?: LevelStat }[];
}

function LevelTooltip({ active, payload }: LevelTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const item = payload[0].payload;
  return (
    <div className="rounded-sm border border-border bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">Jenjang {item.level}</p>
      <p className="mt-1 font-mono text-secondary tabular-nums">
        {item.count} sekolah ({item.percentage}%)
      </p>
    </div>
  );
}

export function LevelDistributionChart({ data }: { data: LevelStat[] }) {
  const nonZero = data.filter((d) => d.count > 0);

  if (nonZero.length === 0) {
    return (
      <div className="flex h-[320px] items-center justify-center text-xs text-muted">
        Tidak ada data jenjang pada kategori ini.
      </div>
    );
  }

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={nonZero}
            dataKey="count"
            nameKey="level"
            cx="50%"
            cy="46%"
            innerRadius={56}
            outerRadius={94}
            paddingAngle={2}
          >
            {nonZero.map((entry) => (
              <Cell
                key={entry.level}
                fill={LEVEL_COLORS[entry.level] ?? "#2b5b84"}
                stroke="var(--bg-surface)"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<LevelTooltip />} />
          <Legend
            verticalAlign="bottom"
            wrapperStyle={{ fontSize: "12px" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
