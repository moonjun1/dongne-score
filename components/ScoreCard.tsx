"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  score: number;
  regionName: string;
  compareScore?: number;
  compareRegionName?: string;
}

function getGradeColor(score: number) {
  if (score >= 80) return "text-green-500";
  if (score >= 60) return "text-blue-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}

function getGradeLabel(score: number) {
  if (score >= 80) return "매우 우수";
  if (score >= 60) return "양호";
  if (score >= 40) return "보통";
  return "개선 필요";
}

function getGradeBg(score: number) {
  if (score >= 80) return "from-green-50 to-emerald-50 border-green-200";
  if (score >= 60) return "from-blue-50 to-sky-50 border-blue-200";
  if (score >= 40) return "from-yellow-50 to-amber-50 border-yellow-200";
  return "from-red-50 to-orange-50 border-red-200";
}

function getBadgeClasses(score: number) {
  if (score >= 80) return "bg-green-100 text-green-700 border-green-300";
  if (score >= 60) return "bg-blue-100 text-blue-700 border-blue-300";
  if (score >= 40) return "bg-yellow-100 text-yellow-700 border-yellow-300";
  return "bg-red-100 text-red-700 border-red-300";
}

function SingleScoreCard({ score, regionName }: { score: number; regionName: string }) {
  return (
    <Card className={`bg-gradient-to-br ${getGradeBg(score)} border-2 rounded-2xl shadow-lg ring-0`}>
      <CardHeader className="pb-0 text-center">
        <p className="text-gray-500 text-sm mb-1">공공서비스 종합 점수</p>
        <CardTitle className="text-xl font-bold text-gray-800">{regionName}</CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <div className={`text-7xl font-black ${getGradeColor(score)} mb-2`}>
          {score}
          <span className="text-3xl text-gray-400">/100</span>
        </div>
        <Badge variant="outline" className={`text-sm px-3 py-1 h-auto ${getBadgeClasses(score)}`}>
          {getGradeLabel(score)}
        </Badge>
      </CardContent>
    </Card>
  );
}

export default function ScoreCard({ score, regionName, compareScore, compareRegionName }: Props) {
  if (compareScore !== undefined && compareRegionName) {
    const diff = score - compareScore;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className={`bg-gradient-to-br ${getGradeBg(score)} border-2 rounded-2xl shadow-lg ring-0`}>
            <CardHeader className="pb-0 text-center">
              <p className="text-gray-500 text-sm mb-1">공공서비스 종합 점수</p>
              <CardTitle className="text-xl font-bold text-gray-800">{regionName}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className={`text-6xl font-black ${getGradeColor(score)} mb-2`}>
                {score}
                <span className="text-2xl text-gray-400">/100</span>
              </div>
              <Badge variant="outline" className={`text-sm px-3 py-1 h-auto ${getBadgeClasses(score)}`}>
                {getGradeLabel(score)}
              </Badge>
            </CardContent>
          </Card>

          <Card className={`bg-gradient-to-br ${getGradeBg(compareScore)} border-2 rounded-2xl shadow-lg ring-0`}>
            <CardHeader className="pb-0 text-center">
              <p className="text-gray-500 text-sm mb-1">공공서비스 종합 점수</p>
              <CardTitle className="text-xl font-bold text-gray-800">{compareRegionName}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className={`text-6xl font-black ${getGradeColor(compareScore)} mb-2`}>
                {compareScore}
                <span className="text-2xl text-gray-400">/100</span>
              </div>
              <Badge variant="outline" className={`text-sm px-3 py-1 h-auto ${getBadgeClasses(compareScore)}`}>
                {getGradeLabel(compareScore)}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Difference indicator */}
        <div className="text-center">
          <span className="inline-flex items-center gap-2 text-sm bg-gray-100 rounded-full px-4 py-2">
            <span className="font-medium text-gray-600">점수 차이</span>
            <span className={`font-black text-lg ${diff > 0 ? "text-blue-600" : diff < 0 ? "text-orange-600" : "text-gray-500"}`}>
              {diff > 0 ? `+${diff}` : diff === 0 ? "0" : diff}점
            </span>
            <span className="text-gray-400">
              ({diff > 0 ? `${regionName} 우세` : diff < 0 ? `${compareRegionName} 우세` : "동일"})
            </span>
          </span>
        </div>
      </div>
    );
  }

  return <SingleScoreCard score={score} regionName={regionName} />;
}
