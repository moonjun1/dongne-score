"use client";

import type { CategoryScore } from "@/lib/scoring";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  categories: CategoryScore[];
}

function getScoreBarColor(score: number) {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-blue-500";
  if (score >= 40) return "bg-yellow-500";
  return "bg-red-500";
}

function getScoreBadgeClasses(score: number) {
  if (score >= 80) return "bg-green-100 text-green-700 border-green-300";
  if (score >= 60) return "bg-blue-100 text-blue-700 border-blue-300";
  if (score >= 40) return "bg-yellow-100 text-yellow-700 border-yellow-300";
  return "bg-red-100 text-red-700 border-red-300";
}

export default function CategoryDetail({ categories }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {categories.map((cat) => (
        <Card
          key={cat.name}
          className={`rounded-xl border-2 shadow-sm transition-all hover:shadow-md ring-0 ${
            cat.available ? "border-gray-100" : "border-gray-50 opacity-60"
          }`}
        >
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">{cat.icon}</span>
                <span className="font-bold text-gray-800">{cat.nameKo}</span>
              </CardTitle>
              {cat.available ? (
                <Badge variant="outline" className={`text-lg font-black h-auto px-2 py-0.5 ${getScoreBadgeClasses(cat.score)}`}>
                  {cat.score}<span className="text-xs text-gray-400 font-normal">/100</span>
                </Badge>
              ) : (
                <span className="text-2xl font-black text-gray-300">
                  -<span className="text-sm text-gray-400 font-normal">/100</span>
                </span>
              )}
            </div>
          </CardHeader>

          <CardContent>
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
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
