export interface CategoryScore {
  name: string;
  nameKo: string;
  score: number; // 0~100
  icon: string;
  description: string;
  rawData: Record<string, number | string | boolean>;
  available: boolean;
}

export interface ScoreResult {
  totalScore: number;
  categories: CategoryScore[];
  regionName: string;
  regionCode: string;
}

// min-max 정규화 기준값 (전국 데이터 기반 대략적 범위)
const NORMALIZATION = {
  bicycle: { min: 0, max: 500 },      // 대여소 수
  disabled: { min: 0, max: 50 },       // 센터 수
  disabledRate: { min: 0, max: 1 },    // 가용률
  library: { min: 0, max: 50 },        // 도서관 수
  libraryAvail: { min: 0, max: 1 },    // 여유율 (1-사용률)
  locker: { min: 0, max: 100 },        // 보관함 위치 수
  traffic: { min: 0, max: 500 },       // 교차로 수
  civil: { min: 0, max: 20 },          // 민원실 수
  civilWait: { min: 0, max: 10 },      // 평균 대기 (낮을수록 좋음)
  busRoute: { min: 0, max: 300 },      // 노선 수
  busStop: { min: 0, max: 5000 },      // 정류소 수
};

function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50;
  const score = ((value - min) / (max - min)) * 100;
  return Math.max(0, Math.min(100, Math.round(score)));
}

interface RawApiData {
  bicycle: { stationCount: number; avgBikesPerStation: number; fallback?: boolean; raw: Record<string, number> };
  disabled: { centerCount: number; availabilityRate: number; fallback?: boolean; raw: Record<string, number> };
  library: { libraryCount: number; usageRate: number; raw: Record<string, number> };
  locker: { lockerLocationCount: number; totalAvailableLockers: number; fallback?: boolean; raw: Record<string, number> };
  traffic: { intersectionCount: number; available: boolean; fallback?: boolean; raw: Record<string, number> };
  civil: { officeCount: number; avgWaiting: number; available: boolean; raw: Record<string, number> };
  bus: { routeCount: number; stopCount: number; available: boolean; raw: Record<string, number> };
}

export function calculateScores(
  data: RawApiData,
  regionName: string,
  regionCode: string
): ScoreResult {
  const categories: CategoryScore[] = [];

  // fallback 시 시도 전체 기준 표시를 위한 접미사
  const sidoName = regionName.split(" ")[0]; // "서울 중랑구" → "서울"

  // 1. 자전거
  const bicycleScore = normalize(data.bicycle.stationCount, NORMALIZATION.bicycle.min, NORMALIZATION.bicycle.max);
  const bicycleSuffix = data.bicycle.fallback ? ` (${sidoName} 전체 기준)` : "";
  categories.push({
    name: "bicycle",
    nameKo: "공영자전거",
    score: bicycleScore,
    icon: "🚲",
    description: `대여소 ${data.bicycle.stationCount}개, 평균 ${data.bicycle.avgBikesPerStation.toFixed(1)}대/대여소${bicycleSuffix}`,
    rawData: data.bicycle.raw,
    available: true,
  });

  // 2. 교통약자
  const disabledScore = Math.round(
    (normalize(data.disabled.centerCount, NORMALIZATION.disabled.min, NORMALIZATION.disabled.max) * 0.5) +
    (normalize(data.disabled.availabilityRate, NORMALIZATION.disabledRate.min, NORMALIZATION.disabledRate.max) * 0.5)
  );
  categories.push({
    name: "disabled",
    nameKo: "교통약자 지원",
    score: disabledScore,
    icon: "♿",
    description: `센터 ${data.disabled.centerCount}개, 차량 가용률 ${(data.disabled.availabilityRate * 100).toFixed(0)}%${data.disabled.fallback ? ` (${sidoName} 전체 기준)` : ""}`,
    rawData: data.disabled.raw,
    available: true,
  });

  // 3. 도서관
  const libraryAvail = 1 - data.library.usageRate;
  const libraryScore = Math.round(
    (normalize(data.library.libraryCount, NORMALIZATION.library.min, NORMALIZATION.library.max) * 0.6) +
    (normalize(libraryAvail, NORMALIZATION.libraryAvail.min, NORMALIZATION.libraryAvail.max) * 0.4)
  );
  categories.push({
    name: "library",
    nameKo: "공공도서관",
    score: libraryScore,
    icon: "📚",
    description: `도서관 ${data.library.libraryCount}개, 좌석 여유율 ${(libraryAvail * 100).toFixed(0)}%`,
    rawData: data.library.raw,
    available: true,
  });

  // 4. 물품보관함
  const lockerScore = normalize(data.locker.lockerLocationCount, NORMALIZATION.locker.min, NORMALIZATION.locker.max);
  categories.push({
    name: "locker",
    nameKo: "공영 물품보관함",
    score: lockerScore,
    icon: "📦",
    description: `보관함 ${data.locker.lockerLocationCount}곳, 사용가능 ${data.locker.totalAvailableLockers}칸${data.locker.fallback ? ` (${sidoName} 전체 기준)` : ""}`,
    rawData: data.locker.raw,
    available: true,
  });

  // 5. 교통안전 신호등
  if (data.traffic.available) {
    const trafficScore = normalize(data.traffic.intersectionCount, NORMALIZATION.traffic.min, NORMALIZATION.traffic.max);
    categories.push({
      name: "traffic",
      nameKo: "교통안전 신호등",
      score: trafficScore,
      icon: "🚦",
      description: `스마트 교차로 ${data.traffic.intersectionCount}개${data.traffic.fallback ? ` (${sidoName} 전체 기준)` : ""}`,
      rawData: data.traffic.raw,
      available: true,
    });
  } else {
    categories.push({
      name: "traffic",
      nameKo: "교통안전 신호등",
      score: 0,
      icon: "🚦",
      description: "데이터 준비 중",
      rawData: {},
      available: false,
    });
  }

  // 6. 민원실
  if (data.civil.available) {
    const waitScore = data.civil.avgWaiting > 0
      ? normalize(NORMALIZATION.civilWait.max - data.civil.avgWaiting, 0, NORMALIZATION.civilWait.max)
      : 80;
    const civilScore = Math.round(
      (normalize(data.civil.officeCount, NORMALIZATION.civil.min, NORMALIZATION.civil.max) * 0.5) +
      (waitScore * 0.5)
    );
    categories.push({
      name: "civil",
      nameKo: "민원실",
      score: civilScore,
      icon: "🏛️",
      description: `민원실 ${data.civil.officeCount}곳, 평균 대기 ${data.civil.avgWaiting.toFixed(1)}명`,
      rawData: data.civil.raw,
      available: true,
    });
  } else {
    categories.push({
      name: "civil",
      nameKo: "민원실",
      score: 0,
      icon: "🏛️",
      description: "데이터 준비 중",
      rawData: {},
      available: false,
    });
  }

  // 7. 초정밀 버스
  if (data.bus.available) {
    const busScore = Math.round(
      (normalize(data.bus.routeCount, NORMALIZATION.busRoute.min, NORMALIZATION.busRoute.max) * 0.5) +
      (normalize(data.bus.stopCount, NORMALIZATION.busStop.min, NORMALIZATION.busStop.max) * 0.5)
    );
    categories.push({
      name: "bus",
      nameKo: "초정밀 버스",
      score: busScore,
      icon: "🚌",
      description: `노선 ${data.bus.routeCount}개, 정류소 ${data.bus.stopCount}개`,
      rawData: data.bus.raw,
      available: true,
    });
  } else {
    categories.push({
      name: "bus",
      nameKo: "초정밀 버스",
      score: 0,
      icon: "🚌",
      description: "데이터 준비 중",
      rawData: {},
      available: false,
    });
  }

  // 종합 점수 (available한 카테고리만)
  const availableCategories = categories.filter((c) => c.available);
  const totalScore = availableCategories.length > 0
    ? Math.round(availableCategories.reduce((sum, c) => sum + c.score, 0) / availableCategories.length)
    : 0;

  return { totalScore, categories, regionName, regionCode };
}
