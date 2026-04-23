// TrialComponents.tsx
"use client";

import React from "react";

interface TrialBadgeProps {
  used: number;
  max?: number;
}

export const TrialBadge: React.FC<TrialBadgeProps> = ({ used, max = 10 }) => {
  const remaining = Math.max(0, max - used);
  const pct = (used / max) * 100;
  const isLow = remaining <= 3;

  return (
    <div className="flex items-center gap-5 px-5 py-3.5 border border-[#1A237E]/[0.06] bg-white/50 backdrop-blur-sm">
      <div className="flex flex-col gap-2 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-bold uppercase tracking-[0.35em] text-[#1A237E]/25">Free Trial</span>
          <span className={`text-[10px] font-black tracking-[0.2em] tabular-nums ${isLow ? "text-[#1A237E]" : "text-[#1A237E]/40"}`}>
            {remaining} <span className="text-[#1A237E]/20 font-medium">/ {max}</span>
          </span>
        </div>
        <div className="h-[1px] bg-[#1A237E]/[0.06] w-36">
          <div
            className="h-full transition-all duration-700 bg-[#1A237E]"
            style={{ width: `${pct}%`, opacity: isLow ? 1 : 0.25 }}
          />
        </div>
      </div>
      <div className="text-[9px] font-black uppercase tracking-widest text-[#1A237E]/20">
        {isLow ? "Low" : "Active"}
      </div>
    </div>
  );
};

interface TrialExhaustedWallProps {
  feature: string;
}

export const TrialExhaustedWall: React.FC<TrialExhaustedWallProps> = ({ feature }) => (
  <div className="flex flex-col items-center justify-center gap-16 py-32 px-8 text-center max-w-lg mx-auto">
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-center gap-3 mb-8">
        <div className="w-8 h-[1px] bg-[#1A237E]/20" />
        <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#1A237E]/25 font-mono">Access Restricted</span>
        <div className="w-8 h-[1px] bg-[#1A237E]/20" />
      </div>
      <h3 className="text-5xl font-medium text-[#1A237E] tracking-tighter leading-[0.9]">
        Trial<br /><span className="text-[#1A237E]/15 italic">Exhausted</span>.
      </h3>
    </div>
    <p className="text-sm text-[#1A237E]/40 leading-relaxed font-light tracking-wide">
      You have used all 10 complimentary {feature} sessions. Upgrade to Premium for unrestricted access across every AI module.
    </p>
    <div className="flex flex-col gap-4 w-full max-w-xs">
      <button className="w-full py-4 bg-[#1A237E] text-[white] text-[9px] font-black uppercase tracking-[0.35em] hover:opacity-80 transition-opacity active:scale-[0.98]">
        Upgrade to Premium
      </button>
      <span className="text-[9px] text-[#1A237E]/20 uppercase tracking-widest font-bold">Billed monthly · Cancel anytime</span>
    </div>
  </div>
);