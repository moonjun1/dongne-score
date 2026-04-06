"use client";

interface Props {
  score: number;
  regionName: string;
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

export default function ScoreCard({ score, regionName }: Props) {
  return (
    <div className={`bg-gradient-to-br ${getGradeBg(score)} border-2 rounded-2xl p-8 text-center shadow-lg`}>
      <p className="text-gray-500 text-sm mb-1">공공서비스 종합 점수</p>
      <h2 className="text-xl font-bold text-gray-800 mb-4">{regionName}</h2>
      <div className={`text-7xl font-black ${getGradeColor(score)} mb-2`}>
        {score}
        <span className="text-3xl text-gray-400">/100</span>
      </div>
      <p className={`text-lg font-semibold ${getGradeColor(score)}`}>
        {getGradeLabel(score)}
      </p>
    </div>
  );
}
