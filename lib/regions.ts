export interface District {
  code: string;
  name: string;
}

export interface Region {
  code: string;
  name: string;
  shortName: string;
  districts: District[];
}

export const REGIONS: Region[] = [
  {
    code: "1100000000",
    name: "서울특별시",
    shortName: "서울",
    districts: [
      { code: "1111000000", name: "종로구" },
      { code: "1114000000", name: "중구" },
      { code: "1117000000", name: "용산구" },
      { code: "1120000000", name: "성동구" },
      { code: "1121500000", name: "광진구" },
      { code: "1123000000", name: "동대문구" },
      { code: "1126000000", name: "중랑구" },
      { code: "1129000000", name: "성북구" },
      { code: "1130500000", name: "강북구" },
      { code: "1132000000", name: "도봉구" },
      { code: "1135000000", name: "노원구" },
      { code: "1138000000", name: "은평구" },
      { code: "1141000000", name: "서대문구" },
      { code: "1144000000", name: "마포구" },
      { code: "1147000000", name: "양천구" },
      { code: "1150000000", name: "강서구" },
      { code: "1153000000", name: "구로구" },
      { code: "1154500000", name: "금천구" },
      { code: "1156000000", name: "영등포구" },
      { code: "1159000000", name: "동작구" },
      { code: "1162000000", name: "관악구" },
      { code: "1165000000", name: "서초구" },
      { code: "1168000000", name: "강남구" },
      { code: "1171000000", name: "송파구" },
      { code: "1174000000", name: "강동구" },
    ],
  },
  {
    code: "2600000000",
    name: "부산광역시",
    shortName: "부산",
    districts: [
      { code: "2611000000", name: "중구" },
      { code: "2614000000", name: "서구" },
      { code: "2617000000", name: "동구" },
      { code: "2620000000", name: "영도구" },
      { code: "2623000000", name: "부산진구" },
      { code: "2626000000", name: "동래구" },
      { code: "2629000000", name: "남구" },
      { code: "2632000000", name: "북구" },
      { code: "2635000000", name: "해운대구" },
      { code: "2638000000", name: "사하구" },
      { code: "2641000000", name: "금정구" },
      { code: "2644000000", name: "강서구" },
      { code: "2647000000", name: "연제구" },
      { code: "2650000000", name: "수영구" },
      { code: "2653000000", name: "사상구" },
    ],
  },
  {
    code: "2700000000",
    name: "대구광역시",
    shortName: "대구",
    districts: [
      { code: "2711000000", name: "중구" },
      { code: "2714000000", name: "동구" },
      { code: "2717000000", name: "서구" },
      { code: "2720000000", name: "남구" },
      { code: "2723000000", name: "북구" },
      { code: "2726000000", name: "수성구" },
      { code: "2729000000", name: "달서구" },
      { code: "2771000000", name: "달성군" },
    ],
  },
  {
    code: "2800000000",
    name: "인천광역시",
    shortName: "인천",
    districts: [
      { code: "2811000000", name: "중구" },
      { code: "2814000000", name: "동구" },
      { code: "2817700000", name: "미추홀구" },
      { code: "2818500000", name: "연수구" },
      { code: "2820000000", name: "남동구" },
      { code: "2823700000", name: "부평구" },
      { code: "2824500000", name: "계양구" },
      { code: "2826000000", name: "서구" },
    ],
  },
  {
    code: "2900000000",
    name: "광주광역시",
    shortName: "광주",
    districts: [
      { code: "2911000000", name: "동구" },
      { code: "2914000000", name: "서구" },
      { code: "2915500000", name: "남구" },
      { code: "2917000000", name: "북구" },
      { code: "2920000000", name: "광산구" },
    ],
  },
  {
    code: "3000000000",
    name: "대전광역시",
    shortName: "대전",
    districts: [
      { code: "3011000000", name: "동구" },
      { code: "3014000000", name: "중구" },
      { code: "3017000000", name: "서구" },
      { code: "3020000000", name: "유성구" },
      { code: "3023000000", name: "대덕구" },
    ],
  },
  {
    code: "3100000000",
    name: "울산광역시",
    shortName: "울산",
    districts: [
      { code: "3111000000", name: "중구" },
      { code: "3114000000", name: "남구" },
      { code: "3117000000", name: "동구" },
      { code: "3120000000", name: "북구" },
      { code: "3171000000", name: "울주군" },
    ],
  },
  {
    code: "3611000000",
    name: "세종특별자치시",
    shortName: "세종",
    districts: [],
  },
  { code: "4100000000", name: "경기도", shortName: "경기", districts: [] },
  { code: "4200000000", name: "강원특별자치도", shortName: "강원", districts: [] },
  { code: "4300000000", name: "충청북도", shortName: "충북", districts: [] },
  { code: "4400000000", name: "충청남도", shortName: "충남", districts: [] },
  { code: "4500000000", name: "전북특별자치도", shortName: "전북", districts: [] },
  { code: "4600000000", name: "전라남도", shortName: "전남", districts: [] },
  { code: "4700000000", name: "경상북도", shortName: "경북", districts: [] },
  { code: "4800000000", name: "경상남도", shortName: "경남", districts: [] },
  { code: "5000000000", name: "제주특별자치도", shortName: "제주", districts: [] },
];

/**
 * stdgCd가 구/군 레벨인지 판별
 * XX00000000 형태면 시도 레벨, XXXXX00000 형태면 구 레벨
 */
export function getStdgPrefix(stdgCd: string): string {
  // 5자리 이후가 모두 0이면 구/군 레벨 (또는 시도 레벨)
  // 3~5자리 중 0이 아닌 값이 있으면 구 레벨 → 5자리 prefix
  const mid = stdgCd.substring(2, 5);
  if (mid !== "000") {
    // 구/군 레벨 → 5자리 prefix
    return stdgCd.substring(0, 5);
  }
  // 시도 레벨 → 2자리 prefix
  return stdgCd.substring(0, 2);
}
