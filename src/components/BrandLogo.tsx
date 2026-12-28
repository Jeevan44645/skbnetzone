import React from "react";

interface BrandLogoProps {
  compact?: boolean;
  lightText?: boolean;
}

export function BrandLogo({ compact = false, lightText = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl font-black text-xs tracking-tighter shadow-xs ${
          lightText
            ? "bg-white text-slate-950"
            : "bg-slate-900 dark:bg-white text-white dark:text-slate-950"
        }`}
      >
        SKB
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-base font-extrabold tracking-tight ${
              lightText ? "text-white" : "text-slate-950 dark:text-white"
            }`}
          >
            SKB{" "}
            <span
              className={
                lightText
                  ? "text-indigo-400"
                  : "text-indigo-600 dark:text-indigo-400"
              }
            >
              NETZONE
            </span>
          </span>
          <span
            className={`text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${
              lightText ? "text-slate-400" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Mysuru • Online Services
          </span>
        </div>
      )}
    </div>
  );
}
