"use client";

import React, { type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface ShimmerButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shimmerColor?: string;
  shimmerSize?: string;
  borderRadius?: string;
  shimmerDuration?: string;
  background?: string;
}

export const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      shimmerColor = "#ffffff",
      shimmerSize = "0.05em",
      shimmerDuration = "3s",
      borderRadius = "100px",
      background = "rgba(0, 0, 0, 1)",
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={cn(
          "group relative z-0 flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap border border-white/10 px-6 py-3 text-white",
          "transform-gpu transition-transform duration-300 ease-in-out active:translate-y-px",
          className
        )}
        style={{
          "--spread": "90deg",
          "--shimmer-color": shimmerColor,
          "--radius": borderRadius,
          "--speed": shimmerDuration,
          "--cut": shimmerSize,
          "--bg": background,
          borderRadius,
          background,
        } as CSSProperties}
        ref={ref}
        {...props}
      >
        {/* Shimmer effect */}
        <div className="absolute inset-0 overflow-hidden blur-[2px]" style={{ borderRadius }}>
          <div className="absolute inset-0 animate-shimmer-slide" style={{ aspectRatio: "1" }}>
            <div
              className="absolute inset-[-100%] w-auto animate-spin-around"
              style={{
                background: `conic-gradient(from calc(270deg - (var(--spread) * 0.5)), transparent 0, ${shimmerColor} var(--spread), transparent var(--spread))`,
              }}
            />
          </div>
        </div>

        {children}

        {/* Inner highlight */}
        <div
          className="absolute inset-0 transition-all duration-300 group-hover:shadow-[inset_0_-6px_10px_#ffffff3f]"
          style={{
            borderRadius,
            boxShadow: "inset 0 -8px 10px #ffffff1f",
          }}
        />

        {/* Background fill */}
        <div
          className="absolute -z-20"
          style={{
            inset: shimmerSize,
            borderRadius,
            background,
          }}
        />
      </button>
    );
  }
);

ShimmerButton.displayName = "ShimmerButton";
