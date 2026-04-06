import { getStdgPrefix } from "./regions";

const API_KEY = process.env.DATA_GO_KR_API_KEY!;

const BASE_URLS = {
  bicycle: "https://apis.data.go.kr/B551982/pbdo_v2",
  disabled: "https://apis.data.go.kr/B551982/tsdo_v2",
  library: "https://apis.data.go.kr/B551982/plr_v2",
  locker: "https://apis.data.go.kr/B551982/psl_v2",
  traffic: "https://apis.data.go.kr/B551982/rti",
  civil: "https://apis.data.go.kr/B551982/cso_v2",
  bus: "https://apis.data.go.kr/B551982/rte",
};

/** 구 단위 코드 → 시도 코드 (앞 2자리 + "00000000") */
function getSidoCode(stdgCd: string): string {
  return stdgCd.substring(0, 2) + "00000000";
}

/** 시도 코드인지 판별 (XX00000000 형태) */
function isSidoCode(stdgCd: string): boolean {
  return stdgCd.substring(2) === "00000000";
}

async function fetchApi(baseUrl: string, path: string, stdgCd: string, numOfRows = 1000, skipStdgCd = false) {
  const stdgParam = skipStdgCd ? "" : `&stdgCd=${stdgCd}`;
  const url = `${baseUrl}/${path}?serviceKey=${API_KEY}&type=json&numOfRows=${numOfRows}&pageNo=1${stdgParam}`;
  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.header?.resultCode !== "K0") return null;
    const body = data.body;
    // Normalize: some APIs return body.items.item instead of body.item
    if (!body.item && body.items?.item) {
      body.item = body.items.item;
    }
    return body;
  } catch {
    return null;
  }
}

// 자전거 API는 lcgvmnInstCd 파라미터를 사용 (stdgCd 아님)
async function fetchBicycleApi(path: string, lcgvmnInstCd: string, numOfRows = 1000) {
  const url = `${BASE_URLS.bicycle}/${path}?serviceKey=${API_KEY}&type=json&numOfRows=${numOfRows}&pageNo=1&lcgvmnInstCd=${lcgvmnInstCd}`;
  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.header?.resultCode !== "K0") return null;
    const body = data.body;
    if (!body.item && body.items?.item) {
      body.item = body.items.item;
    }
    return body;
  } catch {
    return null;
  }
}

// === 1. 공영자전거 ===
export async function fetchBicycleData(stdgCd: string) {
  let [stations, availability] = await Promise.all([
    fetchBicycleApi("inf_101_00010001_v2", stdgCd),
    fetchBicycleApi("inf_101_00010002_v2", stdgCd),
  ]);

  let fallback = false;
  // 구 단위에서 데이터 없으면 시도 코드로 재시도
  if (!isSidoCode(stdgCd) && (!stations || (stations.totalCount ?? 0) === 0)) {
    const sidoCode = getSidoCode(stdgCd);
    [stations, availability] = await Promise.all([
      fetchBicycleApi("inf_101_00010001_v2", sidoCode),
      fetchBicycleApi("inf_101_00010002_v2", sidoCode),
    ]);
    fallback = true;
  }

  const stationCount = stations?.totalCount ?? 0;
  const items = Array.isArray(availability?.item) ? availability.item : availability?.item ? [availability.item] : [];
  const totalParked = items.reduce((sum: number, i: Record<string, string>) => sum + (parseInt(i.bcyclTpkctNocs) || 0), 0);
  const avgAvailability = items.length > 0 ? totalParked / items.length : 0;

  return {
    stationCount,
    avgBikesPerStation: avgAvailability,
    fallback,
    raw: { stationCount, totalParked, dataPoints: items.length },
  };
}

// === 2. 교통약자 이동지원 ===
export async function fetchDisabledTransportData(stdgCd: string) {
  let [centers, vehicles] = await Promise.all([
    fetchApi(BASE_URLS.disabled, "center_info_v2", stdgCd),
    fetchApi(BASE_URLS.disabled, "info_vehicle_use_v2", stdgCd),
  ]);

  let fallback = false;
  if (!isSidoCode(stdgCd) && (!centers || (centers.totalCount ?? 0) === 0)) {
    const sidoCode = getSidoCode(stdgCd);
    [centers, vehicles] = await Promise.all([
      fetchApi(BASE_URLS.disabled, "center_info_v2", sidoCode),
      fetchApi(BASE_URLS.disabled, "info_vehicle_use_v2", sidoCode),
    ]);
    fallback = true;
  }

  const centerCount = centers?.totalCount ?? 0;
  const vItems = Array.isArray(vehicles?.item) ? vehicles.item : vehicles?.item ? [vehicles.item] : [];

  let totalVehicles = 0;
  let availableVehicles = 0;
  for (const v of vItems) {
    totalVehicles += parseInt(v.hldVhclTcntom) || 0;
    availableVehicles += parseInt(v.usePsbltyVhclCnt) || 0;
  }

  const availabilityRate = totalVehicles > 0 ? availableVehicles / totalVehicles : 0;

  return {
    centerCount,
    totalVehicles,
    availableVehicles,
    availabilityRate,
    fallback,
    raw: { centerCount, totalVehicles, availableVehicles },
  };
}

// === 3. 공공도서관 ===
export async function fetchLibraryData(stdgCd: string) {
  // 도서관 API는 시도 코드로 필터 안 됨 → 전체 조회 후 로컬 필터
  const stdgPrefix = getStdgPrefix(stdgCd);
  const [info, realtime] = await Promise.all([
    fetchApi(BASE_URLS.library, "info_v2", stdgCd, 1000, true),
    fetchApi(BASE_URLS.library, "rlt_rdrm_info_v2", stdgCd, 1000, true),
  ]);

  const allItems = Array.isArray(info?.item) ? info.item : info?.item ? [info.item] : [];
  const filtered = allItems.filter((i: Record<string, string>) => i.stdgCd?.startsWith(stdgPrefix));
  const libraryCount = filtered.length;
  const rItems = Array.isArray(realtime?.item) ? realtime.item : realtime?.item ? [realtime.item] : [];

  let totalSeats = 0;
  let usedSeats = 0;
  for (const r of rItems) {
    totalSeats += parseInt(r.tseatCnt) || 0;
    usedSeats += parseInt(r.useSeatCnt) || 0;
  }

  const usageRate = totalSeats > 0 ? usedSeats / totalSeats : 0;

  return {
    libraryCount,
    totalSeats,
    usedSeats,
    remainingSeats: totalSeats - usedSeats,
    usageRate,
    raw: { libraryCount, totalSeats, usedSeats },
  };
}

// === 4. 공영 물품보관함 ===
export async function fetchLockerData(stdgCd: string) {
  let [info, realtime] = await Promise.all([
    fetchApi(BASE_URLS.locker, "locker_info_v2", stdgCd),
    fetchApi(BASE_URLS.locker, "locker_realtime_use_v2", stdgCd),
  ]);

  let fallback = false;
  if (!isSidoCode(stdgCd) && (!info || (info.totalCount ?? 0) === 0)) {
    const sidoCode = getSidoCode(stdgCd);
    [info, realtime] = await Promise.all([
      fetchApi(BASE_URLS.locker, "locker_info_v2", sidoCode),
      fetchApi(BASE_URLS.locker, "locker_realtime_use_v2", sidoCode),
    ]);
    fallback = true;
  }

  const lockerLocationCount = info?.totalCount ?? 0;
  const rItems = Array.isArray(realtime?.item) ? realtime.item : realtime?.item ? [realtime.item] : [];

  let totalAvailable = 0;
  for (const r of rItems) {
    totalAvailable += (parseInt(r.usePsbltyLrgszStlckCnt) || 0)
      + (parseInt(r.usePsbltyMdmszStlckCnt) || 0)
      + (parseInt(r.usePsbltySmlszStlckCnt) || 0);
  }

  return {
    lockerLocationCount,
    totalAvailableLockers: totalAvailable,
    fallback,
    raw: { lockerLocationCount, totalAvailable, dataPoints: rItems.length },
  };
}

// === 5~7: 신호등, 민원실, 버스 (API 활성화 후 추가) ===
export async function fetchTrafficLightData(stdgCd: string) {
  let data = await fetchApi(BASE_URLS.traffic, "crsrd_map_info", stdgCd);

  let fallback = false;
  if (!isSidoCode(stdgCd) && (!data || (data.totalCount ?? 0) === 0)) {
    const sidoCode = getSidoCode(stdgCd);
    data = await fetchApi(BASE_URLS.traffic, "crsrd_map_info", sidoCode);
    fallback = true;
  }

  if (!data) return { intersectionCount: 0, available: false, fallback: false, raw: { intersectionCount: 0 } };
  return {
    intersectionCount: data.totalCount ?? 0,
    available: true,
    fallback,
    raw: { intersectionCount: data.totalCount },
  };
}

export async function fetchCivilServiceData(stdgCd: string) {
  // 민원실 API는 시도 코드(10자리)로 필터 안 됨 → 전체 조회 후 로컬 필터
  const stdgPrefix = getStdgPrefix(stdgCd); // "11" for 서울
  const [info, realtime] = await Promise.all([
    fetchApi(BASE_URLS.civil, "cso_info_v2", stdgCd, 1000, true),
    fetchApi(BASE_URLS.civil, "cso_realtime_v2", stdgCd, 1000, true),
  ]);

  if (!info) return { officeCount: 0, avgWaiting: 0, available: false, raw: { officeCount: 0, avgWaiting: 0, totalWaiting: 0 } };

  const allItems = Array.isArray(info.item) ? info.item : info.item ? [info.item] : [];
  const filtered = allItems.filter((i: Record<string, string>) => i.stdgCd?.startsWith(stdgPrefix));
  const officeCount = filtered.length;

  const rItems = Array.isArray(realtime?.item) ? realtime.item : realtime?.item ? [realtime.item] : [];
  const filteredRealtime = rItems.filter((r: Record<string, string>) => r.stdgCd?.startsWith(stdgPrefix));
  const totalWaiting = filteredRealtime.reduce((sum: number, r: Record<string, string>) => sum + (parseInt(r.wtngCnt) || 0), 0);
  const avgWaiting = filteredRealtime.length > 0 ? totalWaiting / filteredRealtime.length : 0;

  return {
    officeCount,
    avgWaiting,
    available: true,
    raw: { officeCount, avgWaiting, totalWaiting },
  };
}

export async function fetchBusData(stdgCd: string) {
  // 버스 API도 시도 코드로 필터 안 됨 → 전체 조회 후 로컬 필터
  const stdgPrefix = getStdgPrefix(stdgCd);
  const [routes, stops] = await Promise.all([
    fetchApi(BASE_URLS.bus, "mst_info", stdgCd, 1000, true),
    fetchApi(BASE_URLS.bus, "ps_info", stdgCd, 100, true),
  ]);

  if (!routes) return { routeCount: 0, stopCount: 0, available: false, raw: { routeCount: 0, stopCount: 0 } };

  const allRoutes = Array.isArray(routes.item) ? routes.item : routes.item ? [routes.item] : [];
  const filteredRoutes = allRoutes.filter((r: Record<string, string>) => r.stdgCd?.startsWith(stdgPrefix));

  const allStops = Array.isArray(stops?.item) ? stops.item : stops?.item ? [stops.item] : [];
  const filteredStops = allStops.filter((s: Record<string, string>) => s.stdgCd?.startsWith(stdgPrefix));

  return {
    routeCount: filteredRoutes.length,
    stopCount: filteredStops.length,
    available: true,
    raw: { routeCount: filteredRoutes.length, stopCount: filteredStops.length },
  };
}
