"use client";

import { cn } from "@/lib/utils";

export function AnimatedGradientText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "animate-gradient bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#6366f1] bg-[length:200%_auto] bg-clip-text text-transparent",
        className
      )}
    >
      {children}
      <style jsx>{`
        @keyframes gradient {
          0% { background-position: 0% center; }
          50% { background-position: 100% center; }
          100% { background-position: 0% center; }
        }
        .animate-gradient {
          animation: gradient 4s ease-in-out infinite;
        }
      `}</style>
    </span>
  );
}
