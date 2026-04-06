"use client";

import { useState, useCallback } from "react";
import RegionSelect from "@/components/RegionSelect";
import ScoreCard from "@/components/ScoreCard";
import RadarChartComponent from "@/components/RadarChartComponent";
import CategoryDetail from "@/components/CategoryDetail";
import AiExplanation from "@/components/AiExplanation";
import { Separator } from "@/components/ui/separator";
import type { ScoreResult } from "@/lib/scoring";

export default function Home() {
  const [selectedRegion, setSelectedRegion] = useState("");
  const [scoreData, setScoreData] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [explanationLoading, setExplanationLoading] = useState(false);

  const fetchScore = useCallback(async (stdgCd: string) => {
    if (!stdgCd) {
      setScoreData(null);
      setExplanation("");
      return;
    }

    setLoading(true);
    setExplanation("");

    try {
      const res = await fetch(`/api/score?stdgCd=${stdgCd}`);
      const data: ScoreResult = await res.json();
      setScoreData(data);

      // AI 해설 요청
      setExplanationLoading(true);
      try {
        const explainRes = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const explainData = await explainRes.json();
        setExplanation(explainData.explanation);
      } catch {
        setExplanation("");
      } finally {
        setExplanationLoading(false);
      }
    } catch (error) {
      console.error("Failed to fetch score:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRegionChange = (code: string) => {
    setSelectedRegion(code);
    fetchScore(code);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-black text-gray-900 mb-1">
              📊 동네 점수
            </h1>
            <p className="text-gray-500 text-sm">
              전국 통합데이터 7종으로 보는 우리 동네 공공서비스 성적표
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Region Select */}
        <div className="flex justify-center">
          <RegionSelect
            value={selectedRegion}
            onChange={handleRegionChange}
            disabled={loading}
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
            <p className="mt-4 text-gray-500">공공데이터를 분석하고 있습니다...</p>
          </div>
        )}

        {/* Results */}
        {scoreData && !loading && (
          <>
            {/* Score Card */}
            <ScoreCard score={scoreData.totalScore} regionName={scoreData.regionName} />

            {/* Radar Chart */}
            <RadarChartComponent categories={scoreData.categories} />

            {/* AI Explanation */}
            <AiExplanation explanation={explanation} loading={explanationLoading} />

            <Separator className="my-2" />

            {/* Category Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4">상세 분석</h3>
              <CategoryDetail categories={scoreData.categories} />
            </div>

            {/* Data Source */}
            <Separator className="my-2" />
            <div className="text-center text-xs text-gray-400 py-4">
              <p>데이터 출처: 행정안전부 전국 통합개방데이터 (공공데이터포털)</p>
              <p>자전거 | 교통약자 | 도서관 | 물품보관함 | 신호등 | 민원실 | 버스</p>
              <p className="mt-1">2026 전국 통합데이터 활용 공모전 출품작</p>
            </div>
          </>
        )}

        {/* Empty State */}
        {!selectedRegion && !loading && (
          <div className="text-center py-16">
            <p className="text-6xl mb-4">🏘️</p>
            <p className="text-gray-400 text-lg">지역을 선택하면 공공서비스 점수를 분석합니다</p>
            <p className="text-gray-300 text-sm mt-2">전국 시도 → 구/군 단위 분석 가능</p>
          </div>
        )}
      </div>
    </main>
  );
}
