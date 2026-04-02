"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface BorderBeamProps {
  size?: number;
  duration?: number;
  colorFrom?: string;
  colorTo?: string;
  className?: string;
}

export function BorderBeam({
  className,
  size = 50,
  duration = 6,
  colorFrom = "#6366f1",
  colorTo = "#a855f7",
}: BorderBeamProps) {
  const beamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = beamRef.current;
    if (!el) return;

    let start: number;
    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = (timestamp - start) / 1000;
      const progress = (elapsed % duration) / duration;

      // Move around the border
      const parent = el.parentElement;
      if (!parent) return;
      const w = parent.offsetWidth;
      const h = parent.offsetHeight;
      const perimeter = 2 * (w + h);
      const pos = progress * perimeter;

      let x = 0, y = 0;
      if (pos < w) { x = pos; y = 0; }
      else if (pos < w + h) { x = w; y = pos - w; }
      else if (pos < 2 * w + h) { x = w - (pos - w - h); y = h; }
      else { x = 0; y = h - (pos - 2 * w - h); }

      el.style.left = `${x - size / 2}px`;
      el.style.top = `${y - size / 2}px`;

      requestAnimationFrame(animate);
    };
    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [size, duration]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <div
        ref={beamRef}
        className={cn("absolute rounded-full blur-sm", className)}
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${colorFrom}, ${colorTo}, transparent)`,
        }}
      />
    </div>
  );
}
