"use client";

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
  return (
    <Select
      value={value || null}
      onValueChange={(val) => {
        if (val !== null) onChange(val as string);
      }}
      disabled={disabled}
    >
      <SelectTrigger className="w-full max-w-xs px-4 py-3 h-auto text-lg font-medium bg-white border-2 border-gray-200 rounded-xl shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
        <SelectValue placeholder="지역을 선택하세요" />
      </SelectTrigger>
      <SelectContent>
        {REGIONS.map((r) => (
          <SelectItem key={r.code} value={r.code}>
            {r.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
