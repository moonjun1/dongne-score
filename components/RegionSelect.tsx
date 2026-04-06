"use client";

import { useState } from "react";
import { REGIONS } from "@/lib/regions";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface Props {
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
}

export default function RegionSelect({ value, onChange, disabled }: Props) {
  const [selectedSido, setSelectedSido] = useState("");

  const currentRegion = REGIONS.find((r) => r.code === selectedSido);
  const hasDistricts = currentRegion && currentRegion.districts.length > 0;

  const handleSidoChange = (sidoCode: string | null) => {
    if (!sidoCode) return;
    setSelectedSido(sidoCode);
    const region = REGIONS.find((r) => r.code === sidoCode);
    // 구/군이 없는 시도는 바로 조회
    if (!region || region.districts.length === 0) {
      onChange(sidoCode);
    }
  };

  const handleDistrictChange = (districtCode: string | null) => {
    if (!districtCode) return;
    onChange(districtCode);
  };

  return (
    <div className="flex flex-row gap-3 items-center flex-wrap justify-center">
      {/* 시도 선택 */}
      <Select
        value={selectedSido || undefined}
        onValueChange={handleSidoChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-44 px-4 py-3 h-auto text-lg font-medium bg-white border-2 border-gray-200 rounded-xl shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
          <SelectValue placeholder="시/도 선택" />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((r) => (
            <SelectItem key={r.code} value={r.code} label={r.shortName}>
              {r.shortName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* 구/군 선택 (구/군이 있는 시도만) */}
      {hasDistricts && (
        <Select
          value={value && value !== selectedSido ? value : undefined}
          onValueChange={handleDistrictChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-44 px-4 py-3 h-auto text-lg font-medium bg-white border-2 border-gray-200 rounded-xl shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
            <SelectValue placeholder="구/군 선택" />
          </SelectTrigger>
          <SelectContent>
            {currentRegion.districts.map((d) => (
              <SelectItem key={d.code} value={d.code} label={d.name}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
