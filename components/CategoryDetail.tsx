"use client";

import { useState } from "react";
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

const SCORING_EXPLANATIONS: Record<string, string> = {
  bicycle: "대여소 수를 기준으로 점수를 산출합니다. 전국 최대 500개 대여소를 기준으로 정규화합니다.",
  disabled: "교통약자 이동지원 센터 수(50%)와 차량 가용률(50%)을 결합하여 산출합니다.",
  library: "도서관 수(60%)와 좌석 여유율(40%)을 결합하여 산출합니다.",
  locker: "공영 물품보관함 설치 위치 수를 기준으로 점수를 산출합니다. 전국 최대 100곳 기준으로 정규화합니다.",
  traffic: "스마트 교차로(신호등) 수를 기준으로 점수를 산출합니다. 전국 최대 500개 기준으로 정규화합니다.",
  civil: "민원실 수(50%)와 대기 시간 점수(50%)를 결합하여 산출합니다. 대기 시간은 적을수록 높은 점수를 받습니다.",
  bus: "버스 노선 수(50%)와 정류소 수(50%)를 결합하여 산출합니다.",
};

function RawDataTable({ rawData }: { rawData: Record<string, number | string | boolean> }) {
  const entries = Object.entries(rawData);
  if (entries.length === 0) return null;

  const LABEL_MAP: Record<string, string> = {
    stationCount: "대여소 수",
    totalParked: "총 거치 자전거",
    dataPoints: "데이터 포인트",
    centerCount: "센터 수",
    totalVehicles: "총 차량",
    availableVehicles: "가용 차량",
    libraryCount: "도서관 수",
    totalSeats: "총 좌석 수",
    usedSeats: "사용 좌석 수",
    lockerLocationCount: "보관함 위치 수",
    totalAvailable: "사용 가능 칸",
    intersectionCount: "교차로 수",
    officeCount: "민원실 수",
    avgWaiting: "평균 대기",
    totalWaiting: "총 대기",
    routeCount: "노선 수",
    stopCount: "정류소 수",
  };

  return (
    <div className="mt-3 bg-gray-50 rounded-lg p-3">
      <p className="text-xs font-semibold text-gray-500 mb-2">원시 데이터</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
        {entries.map(([key, value]) => (
          <div key={key} className="flex justify-between text-xs">
            <span className="text-gray-500">{LABEL_MAP[key] || key}</span>
            <span className="font-medium text-gray-700">
              {typeof value === "number" ? (Number.isInteger(value) ? value.toLocaleString() : value.toFixed(2)) : String(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CategoryDetail({ categories }: Props) {
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  const toggleCard = (name: string) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {categories.map((cat) => {
        const isExpanded = expandedCards.has(cat.name);
        return (
          <Card
            key={cat.name}
            className={`rounded-xl border-2 shadow-sm transition-all hover:shadow-md ring-0 cursor-pointer select-none ${
              cat.available ? "border-gray-100" : "border-gray-50 opacity-60"
            } ${isExpanded ? "border-blue-200 shadow-md" : ""}`}
            onClick={() => cat.available && toggleCard(cat.name)}
          >
            <CardHeader className="pb-0">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="font-bold text-gray-800">{cat.nameKo}</span>
                </CardTitle>
                <div className="flex items-center gap-2">
                  {cat.available ? (
                    <Badge
                      variant="outline"
                      className={`text-lg font-black h-auto px-2 py-0.5 ${getScoreBadgeClasses(cat.score)}`}
                    >
                      {cat.score}
                      <span className="text-xs text-gray-400 font-normal">/100</span>
                    </Badge>
                  ) : (
                    <span className="text-2xl font-black text-gray-300">
                      -<span className="text-sm text-gray-400 font-normal">/100</span>
                    </span>
                  )}
                  {cat.available && (
                    <span
                      className={`text-gray-400 transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    >
                      ▼
                    </span>
                  )}
                </div>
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

                  {/* Accordion expanded content */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isExpanded ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="border-t border-gray-100 pt-3">
                      <p className="text-xs font-semibold text-blue-600 mb-1">
                        이 점수는 어떻게 계산되었나?
                      </p>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {SCORING_EXPLANATIONS[cat.name] || "점수 산출 기준 정보를 준비 중입니다."}
                      </p>
                      <RawDataTable rawData={cat.rawData} />
                    </div>
                  </div>
                </>
              )}

              {!cat.available && (
                <p className="text-sm text-gray-400 italic">{cat.description}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
