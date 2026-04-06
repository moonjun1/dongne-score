import { NextRequest, NextResponse } from "next/server";
import {
  fetchBicycleData,
  fetchDisabledTransportData,
  fetchLibraryData,
  fetchLockerData,
  fetchTrafficLightData,
  fetchCivilServiceData,
  fetchBusData,
} from "@/lib/api-clients";
import { calculateScores } from "@/lib/scoring";
import { REGIONS } from "@/lib/regions";

export async function GET(request: NextRequest) {
  const stdgCd = request.nextUrl.searchParams.get("stdgCd");

  if (!stdgCd) {
    return NextResponse.json({ error: "stdgCd parameter required" }, { status: 400 });
  }

  // 시도 또는 구/군 이름 찾기
  let regionName = stdgCd;
  for (const region of REGIONS) {
    if (region.code === stdgCd) {
      regionName = region.name;
      break;
    }
    const district = region.districts.find((d) => d.code === stdgCd);
    if (district) {
      regionName = `${region.shortName} ${district.name}`;
      break;
    }
  }

  try {
    // 7종 API 병렬 호출
    const [bicycle, disabled, library, locker, traffic, civil, bus] = await Promise.all([
      fetchBicycleData(stdgCd),
      fetchDisabledTransportData(stdgCd),
      fetchLibraryData(stdgCd),
      fetchLockerData(stdgCd),
      fetchTrafficLightData(stdgCd),
      fetchCivilServiceData(stdgCd),
      fetchBusData(stdgCd),
    ]);

    const result = calculateScores(
      { bicycle, disabled, library, locker, traffic, civil, bus },
      regionName,
      stdgCd
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Score API error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
