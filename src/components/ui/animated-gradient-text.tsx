"use client";

import { cn } from "@/lib/utils";

export interface AnimatedGradientTextProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  colorFrom?: string;
  colorTo?: string;
}

export function AnimatedGradientText({
  children,
  className,
  colorFrom = "#6366f1",
  colorTo = "#a855f7",
  ...props
}: AnimatedGradientTextProps) {
  return (
    <span
      className={cn("inline animate-gradient bg-clip-text text-transparent", className)}
      style={{
        backgroundImage: `linear-gradient(to right, ${colorFrom}, ${colorTo}, ${colorFrom})`,
        backgroundSize: "300% 100%",
      }}
      {...props}
    >
      {children}
    </span>
  );
}
