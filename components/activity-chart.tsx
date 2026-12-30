"use client";

import { useState } from "react";
import type { DailyActivityPoint } from "@/lib/types";

export function ActivityChart({ data }: { data: DailyActivityPoint[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(
    data.length - 1
  );

  const maxTotal = Math.max(
    ...data.map((d) => d.autoActions + d.humanApprovals),
    1
  );
  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs text-[#57534E]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#141413]" />
            Eksekusi Tool Otomatis
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#FACC15]" />
            Checkpoint Manusia
          </span>
        </div>

        {activePoint && (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE047] bg-[#FEFCE8] px-2.5 py-1 text-xs font-medium text-[#141413] tabular-nums">
            <span className="font-bold">{activePoint.day}:</span>
            <span>{activePoint.autoActions} tool</span>
            <span className="text-[#A8A29E]">·</span>
            <span>{activePoint.humanApprovals} HITL</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-7 items-end gap-3 pt-4">
        {data.map((point, index) => {
          const total = point.autoActions + point.humanApprovals;
          const autoHeightPct = (point.autoActions / maxTotal) * 100;
          const humanHeightPct = (point.humanApprovals / maxTotal) * 100;
          const isSelected = hoveredIndex === index;

          return (
            <button
              key={point.day}
              type="button"
              onMouseEnter={() => setHoveredIndex(index)}
              onFocus={() => setHoveredIndex(index)}
              className="group flex flex-col items-center gap-2 focus:outline-none"
              aria-label={`${point.day}: ${point.autoActions} aksi otomatis, ${point.humanApprovals} checkpoint manusia`}
            >
              <span
                className={`text-[11px] font-semibold tabular-nums transition-colors ${
                  isSelected ? "text-[#141413]" : "text-[#78716C]"
                }`}
              >
                {total}
              </span>
              <div className="flex h-36 w-full max-w-[44px] flex-col justify-end gap-1 rounded-lg bg-[#FAFAF7] p-1 ring-1 ring-transparent transition-all group-hover:ring-[#FDE047]">
                <div
                  className="w-full rounded-[5px] bg-[#FACC15] transition-all duration-300"
                  style={{ height: `${Math.max(humanHeightPct, 10)}%` }}
                />
                <div
                  className={`w-full rounded-[5px] transition-all duration-300 ${
                    isSelected ? "bg-[#141413]" : "bg-[#292524]/85"
                  }`}
                  style={{ height: `${Math.max(autoHeightPct, 16)}%` }}
                />
              </div>
              <span
                className={`text-xs font-medium ${
                  isSelected
                    ? "rounded-full bg-[#FEF9C3] px-2 py-0.5 font-semibold text-[#141413]"
                    : "text-[#57534E]"
                }`}
              >
                {point.day}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
