"use client";

import { cn } from "@/lib/utils";

interface ShimmerButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shimmerColor?: string;
  shimmerSize?: string;
  shimmerDuration?: string;
  background?: string;
}

export function ShimmerButton({
  children,
  className,
  shimmerColor = "rgba(255,255,255,0.1)",
  shimmerSize = "0.1em",
  shimmerDuration = "2s",
  background = "linear-gradient(135deg, #6366f1, #8b5cf6)",
  ...props
}: ShimmerButtonProps) {
  return (
    <button
      className={cn(
        "group relative inline-flex items-center justify-center overflow-hidden rounded-xl px-6 py-3 font-medium text-white transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]",
        className
      )}
      style={{ background }}
      {...props}
    >
      <div
        className="absolute inset-0 overflow-hidden rounded-xl"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 20%, black 80%, transparent)",
        }}
      >
        <div
          className="animate-shimmer absolute inset-y-0 w-1/2"
          style={{
            background: `linear-gradient(90deg, transparent, ${shimmerColor}, transparent)`,
            animationDuration: shimmerDuration,
          }}
        />
      </div>
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-200%); }
          100% { transform: translateX(400%); }
        }
        .animate-shimmer {
          animation: shimmer ${shimmerDuration} ease-in-out infinite;
        }
      `}</style>
    </button>
  );
}
