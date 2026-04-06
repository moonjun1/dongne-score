"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface Props {
  explanation: string;
  loading: boolean;
}

export default function AiExplanation({ explanation, loading }: Props) {
  if (loading) {
    return (
      <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-100 rounded-2xl shadow-sm ring-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-xl">🤖</span>
            <span className="font-bold text-purple-800">AI 분석 리포트</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-purple-100 rounded w-full" />
            <div className="h-4 bg-purple-100 rounded w-5/6" />
            <div className="h-4 bg-purple-100 rounded w-4/6" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!explanation) return null;

  return (
    <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-100 rounded-2xl shadow-sm ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-xl">🤖</span>
          <span className="font-bold text-purple-800">AI 분석 리포트</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{explanation}</p>
      </CardContent>
    </Card>
  );
}
