"use client";

import type { CategoryScore } from "@/lib/scoring";

interface Props {
  categories: CategoryScore[];
}

function getScoreBarColor(score: number) {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-blue-500";
  if (score >= 40) return "bg-yellow-500";
  return "bg-red-500";
}

export default function CategoryDetail({ categories }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {categories.map((cat) => (
        <div
          key={cat.name}
          className={`bg-white rounded-xl border-2 p-5 shadow-sm transition-all hover:shadow-md ${
            cat.available ? "border-gray-100" : "border-gray-50 opacity-60"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{cat.icon}</span>
              <span className="font-bold text-gray-800">{cat.nameKo}</span>
            </div>
            <span className={`text-2xl font-black ${cat.available ? "" : "text-gray-300"}`}>
              {cat.available ? `${cat.score}` : "-"}
              <span className="text-sm text-gray-400 font-normal">/100</span>
            </span>
          </div>

          {cat.available && (
            <>
              <div className="w-full bg-gray-100 rounded-full h-3 mb-2">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${getScoreBarColor(cat.score)}`}
                  style={{ width: `${cat.score}%` }}
                />
              </div>
              <p className="text-sm text-gray-500">{cat.description}</p>
            </>
          )}

          {!cat.available && (
            <p className="text-sm text-gray-400 italic">{cat.description}</p>
          )}
        </div>
      ))}
    </div>
  );
}
