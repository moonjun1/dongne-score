"use client";

import { REGIONS } from "@/lib/regions";

interface Props {
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
}

export default function RegionSelect({ value, onChange, disabled }: Props) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full max-w-xs px-4 py-3 text-lg font-medium bg-white border-2 border-gray-200 rounded-xl shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <option value="">지역을 선택하세요</option>
      {REGIONS.map((r) => (
        <option key={r.code} value={r.code}>
          {r.name}
        </option>
      ))}
    </select>
  );
}
