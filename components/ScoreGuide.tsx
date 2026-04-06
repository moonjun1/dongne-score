"use client";

export default function ScoreGuide() {
  return (
    <div className="flex flex-wrap justify-center gap-3 text-xs">
      <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 rounded-full px-3 py-1">
        <span className="w-2 h-2 rounded-full bg-green-500" />
        80~100 매우 우수
      </span>
      <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-3 py-1">
        <span className="w-2 h-2 rounded-full bg-blue-500" />
        60~79 양호
      </span>
      <span className="inline-flex items-center gap-1 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full px-3 py-1">
        <span className="w-2 h-2 rounded-full bg-yellow-500" />
        40~59 보통
      </span>
      <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 rounded-full px-3 py-1">
        <span className="w-2 h-2 rounded-full bg-red-500" />
        0~39 개선 필요
      </span>
    </div>
  );
}
