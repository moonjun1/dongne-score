"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import type { CategoryScore } from "@/lib/scoring";

interface Props {
  categories: CategoryScore[];
  compareCategories?: CategoryScore[];
  regionName?: string;
  compareRegionName?: string;
}

export default function RadarChartComponent({
  categories,
  compareCategories,
  regionName,
  compareRegionName,
}: Props) {
  const isCompare = !!compareCategories;

  const data = categories.map((c) => {
    const entry: Record<string, string | number> = {
      category: `${c.icon} ${c.nameKo}`,
      score: c.available ? c.score : 0,
      fullMark: 100,
    };
    if (isCompare) {
      const match = compareCategories.find((cc) => cc.name === c.name);
      entry.compareScore = match?.available ? match.score : 0;
    }
    return entry;
  });

  return (
    <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 shadow-lg">
      <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
        카테고리별 점수
      </h3>
      <ResponsiveContainer width="100%" height={350}>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fontSize: 12, fill: "#374151" }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fontSize: 10, fill: "#9ca3af" }}
          />
          <Tooltip
            formatter={(value) => [`${value}점`, "점수"]}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
            }}
          />
          <Radar
            name={isCompare && regionName ? regionName : "점수"}
            dataKey="score"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={isCompare ? 0.2 : 0.3}
            strokeWidth={2}
          />
          {isCompare && (
            <Radar
              name={compareRegionName || "비교 지역"}
              dataKey="compareScore"
              stroke="#f97316"
              fill="#f97316"
              fillOpacity={0.2}
              strokeWidth={2}
            />
          )}
          {isCompare && <Legend />}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
