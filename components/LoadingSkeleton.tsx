"use client";

export default function LoadingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Score Card Skeleton */}
      <div className="bg-gray-100 rounded-2xl border-2 border-gray-200 p-8">
        <div className="text-center space-y-3">
          <div className="h-4 bg-gray-200 rounded w-32 mx-auto" />
          <div className="h-6 bg-gray-200 rounded w-24 mx-auto" />
          <div className="h-16 bg-gray-200 rounded w-40 mx-auto" />
          <div className="h-6 bg-gray-200 rounded w-20 mx-auto" />
        </div>
      </div>

      {/* Radar Chart Skeleton */}
      <div className="bg-white rounded-2xl border-2 border-gray-100 p-6">
        <div className="h-5 bg-gray-200 rounded w-28 mx-auto mb-4" />
        <div className="flex items-center justify-center h-[350px]">
          <div className="w-56 h-56 rounded-full border-4 border-gray-200 border-dashed" />
        </div>
      </div>

      {/* Category Cards Skeleton */}
      <div>
        <div className="h-5 bg-gray-200 rounded w-20 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border-2 border-gray-100 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-200 rounded-full" />
                  <div className="h-4 bg-gray-200 rounded w-20" />
                </div>
                <div className="h-6 bg-gray-200 rounded w-12" />
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3" />
              <div className="h-3 bg-gray-200 rounded w-3/4" />
            </div>
          ))}
        </div>
      </div>

      {/* Loading Text */}
      <div className="text-center py-4">
        <div className="inline-block animate-spin rounded-full h-6 w-6 border-3 border-blue-500 border-t-transparent mb-3" />
        <p className="text-gray-500 text-sm">공공데이터 7종을 분석하고 있습니다...</p>
      </div>
    </div>
  );
}
