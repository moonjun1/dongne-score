"use client";

import { useState, useCallback, useEffect } from "react";
import RegionSelect from "@/components/RegionSelect";
import ScoreCard from "@/components/ScoreCard";
import RadarChartComponent from "@/components/RadarChartComponent";
import CategoryDetail from "@/components/CategoryDetail";
import AiExplanation from "@/components/AiExplanation";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import ScoreGuide from "@/components/ScoreGuide";
import { Separator } from "@/components/ui/separator";
import type { ScoreResult } from "@/lib/scoring";

export default function Home() {
  const [selectedRegion, setSelectedRegion] = useState("");
  const [scoreData, setScoreData] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [explanationLoading, setExplanationLoading] = useState(false);

  // Compare mode
  const [compareMode, setCompareMode] = useState(false);
  const [compareRegion, setCompareRegion] = useState("");
  const [compareData, setCompareData] = useState<ScoreResult | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);

  // Share: read stdgCd from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stdgCd = params.get("stdgCd");
    if (stdgCd) {
      setSelectedRegion(stdgCd);
      fetchScore(stdgCd);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      // AI explanation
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

  const fetchCompareScore = useCallback(async (stdgCd: string) => {
    if (!stdgCd) {
      setCompareData(null);
      return;
    }

    setCompareLoading(true);
    try {
      const res = await fetch(`/api/score?stdgCd=${stdgCd}`);
      const data: ScoreResult = await res.json();
      setCompareData(data);
    } catch (error) {
      console.error("Failed to fetch compare score:", error);
    } finally {
      setCompareLoading(false);
    }
  }, []);

  const handleRegionChange = (code: string) => {
    setSelectedRegion(code);
    fetchScore(code);
  };

  const handleCompareRegionChange = (code: string) => {
    setCompareRegion(code);
    fetchCompareScore(code);
  };

  const toggleCompareMode = () => {
    if (compareMode) {
      setCompareMode(false);
      setCompareRegion("");
      setCompareData(null);
    } else {
      setCompareMode(true);
    }
  };

  const handleShare = async () => {
    if (!selectedRegion) return;
    const url = `${window.location.origin}${window.location.pathname}?stdgCd=${selectedRegion}`;
    try {
      await navigator.clipboard.writeText(url);
      alert("링크가 클립보드에 복사되었습니다!");
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      alert("링크가 클립보드에 복사되었습니다!");
    }
  };

  const isAnyLoading = loading || compareLoading;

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
        <div className="space-y-3">
          <div className="flex justify-center">
            <RegionSelect
              value={selectedRegion}
              onChange={handleRegionChange}
              disabled={isAnyLoading}
            />
          </div>

          {/* Compare / Share buttons */}
          {scoreData && !loading && (
            <div className="flex justify-center gap-3">
              <button
                onClick={toggleCompareMode}
                className={`text-sm px-4 py-2 rounded-full border-2 font-medium transition-all ${
                  compareMode
                    ? "bg-orange-50 border-orange-300 text-orange-700"
                    : "bg-white border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {compareMode ? "비교 취소 ✕" : "🔄 비교하기"}
              </button>
              <button
                onClick={handleShare}
                className="text-sm px-4 py-2 rounded-full border-2 bg-white border-gray-200 text-gray-600 hover:border-green-300 hover:text-green-600 font-medium transition-all"
              >
                🔗 공유하기
              </button>
            </div>
          )}

          {/* Compare region select */}
          {compareMode && (
            <div className="flex justify-center">
              <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 space-y-2">
                <p className="text-sm font-medium text-orange-700 text-center">비교할 지역을 선택하세요</p>
                <RegionSelect
                  value={compareRegion}
                  onChange={handleCompareRegionChange}
                  disabled={isAnyLoading}
                />
              </div>
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading && <LoadingSkeleton />}

        {/* Compare Loading */}
        {compareLoading && !loading && (
          <div className="text-center py-6">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-orange-500 border-t-transparent" />
            <p className="mt-3 text-gray-500 text-sm">비교 지역 데이터를 분석하고 있습니다...</p>
          </div>
        )}

        {/* Results */}
        {scoreData && !loading && (
          <>
            {/* Score Card */}
            <ScoreCard
              score={scoreData.totalScore}
              regionName={scoreData.regionName}
              compareScore={compareData?.totalScore}
              compareRegionName={compareData?.regionName}
            />

            {/* Score Guide */}
            <ScoreGuide />

            {/* Radar Chart */}
            <RadarChartComponent
              categories={scoreData.categories}
              compareCategories={compareData?.categories}
              regionName={scoreData.regionName}
              compareRegionName={compareData?.regionName}
            />

            {/* AI Explanation */}
            <AiExplanation explanation={explanation} loading={explanationLoading} />

            <Separator className="my-2" />

            {/* Category Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">상세 분석</h3>
              <p className="text-xs text-gray-400 mb-4">카드를 클릭하면 상세 정보를 확인할 수 있습니다</p>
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
