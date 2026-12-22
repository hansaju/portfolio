"use client";

import { useEffect, useState } from "react";

const STEPS = 10;

/**
 * How a blue/green release looks from the load balancer: ten blocks of traffic that move over,
 * one at a time, to whichever side of the badge is facing you.
 */
export function Traffic({ side }: { side: "front" | "back" }) {
  const target = side === "back" ? STEPS : 0;
  const [green, setGreen] = useState(0);

  useEffect(() => {
    if (green === target) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setGreen(still ? target : green + Math.sign(target - green)), still ? 0 : 55);
    return () => clearTimeout(t);
  }, [green, target]);

  return (
    <span aria-hidden="true" className="flex items-center gap-3 font-mono text-[12px] text-muted-foreground tabular-nums">
      <span className="w-[11ch] whitespace-nowrap text-right">blue {(STEPS - green) * 10}%</span>
      <span className="flex gap-[3px]">
        {Array.from({ length: STEPS }, (_, i) => (
          <i key={i} className={`size-2 ${i >= STEPS - green ? "bg-green" : "bg-blue"}`} />
        ))}
      </span>
      <span className="w-[11ch] whitespace-nowrap text-left">green {green * 10}%</span>
    </span>
  );
}
