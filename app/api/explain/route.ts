import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { totalScore, categories, regionName } = body;

  // LLM API 키 확인
  const openaiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (!openaiKey && !anthropicKey) {
    // LLM 없으면 규칙 기반 해설 생성
    return NextResponse.json({ explanation: generateRuleBasedExplanation(totalScore, categories, regionName) });
  }

  const prompt = buildPrompt(totalScore, categories, regionName);

  try {
    if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiKey}` },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });
      const data = await res.json();
      return NextResponse.json({ explanation: data.choices?.[0]?.message?.content ?? "해설 생성 실패" });
    }

    if (anthropicKey) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-haiku-20241022",
          max_tokens: 500,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      return NextResponse.json({ explanation: data.content?.[0]?.text ?? "해설 생성 실패" });
    }
  } catch {
    return NextResponse.json({ explanation: generateRuleBasedExplanation(totalScore, categories, regionName) });
  }
}

function buildPrompt(totalScore: number, categories: Array<{ nameKo: string; score: number; description: string; available: boolean }>, regionName: string) {
  const available = categories.filter((c) => c.available);
  const catText = available.map((c) => `- ${c.nameKo}: ${c.score}점 (${c.description})`).join("\n");

  return `당신은 공공서비스 분석 전문가입니다. 아래 데이터를 바탕으로 ${regionName}의 공공서비스 현황을 3~4문장으로 친근하게 해설해주세요.

종합 점수: ${totalScore}점/100점
카테고리별 점수:
${catText}

규칙:
- 한국어로 작성
- 가장 높은 점수와 낮은 점수를 언급
- 개선 방향을 1가지 제안
- 이모지 사용 가능
- 친근하고 쉬운 말투로`;
}

function generateRuleBasedExplanation(
  totalScore: number,
  categories: Array<{ nameKo: string; score: number; icon: string; available: boolean }>,
  regionName: string
): string {
  const available = categories.filter((c: { available: boolean }) => c.available);
  if (available.length === 0) return "데이터를 불러오는 중입니다.";

  const sorted = [...available].sort((a, b) => b.score - a.score);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  let grade = "";
  if (totalScore >= 80) grade = "매우 우수";
  else if (totalScore >= 60) grade = "양호";
  else if (totalScore >= 40) grade = "보통";
  else grade = "개선 필요";

  return `${regionName}의 공공서비스 종합 점수는 ${totalScore}점으로 "${grade}" 수준입니다. ${best.icon} ${best.nameKo} 분야가 ${best.score}점으로 가장 우수하며, ${worst.icon} ${worst.nameKo} 분야는 ${worst.score}점으로 상대적으로 부족합니다. ${worst.nameKo} 인프라 확충이 우선적으로 필요해 보입니다.`;
}
