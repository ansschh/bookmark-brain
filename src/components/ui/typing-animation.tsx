"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface TypingAnimationProps {
  words?: string[];
  children?: string;
  className?: string;
  duration?: number;
  deleteSpeed?: number;
  pauseDelay?: number;
  loop?: boolean;
  showCursor?: boolean;
  cursorStyle?: "line" | "block" | "underscore";
}

export function TypingAnimation({
  words,
  children,
  className,
  duration = 80,
  deleteSpeed = 40,
  pauseDelay = 1500,
  loop = false,
  showCursor = true,
  cursorStyle = "line",
}: TypingAnimationProps) {
  const allWords = words ?? (children ? [children] : []);
  const [displayText, setDisplayText] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [phase, setPhase] = useState<"typing" | "pause" | "deleting">("typing");

  useEffect(() => {
    if (allWords.length === 0) return;
    const currentWord = allWords[wordIndex] || "";

    const timeout = setTimeout(() => {
      if (phase === "typing") {
        if (charIndex < currentWord.length) {
          setDisplayText(currentWord.slice(0, charIndex + 1));
          setCharIndex(charIndex + 1);
        } else if (allWords.length > 1 || loop) {
          setPhase("pause");
        }
      } else if (phase === "pause") {
        setPhase("deleting");
      } else if (phase === "deleting") {
        if (charIndex > 0) {
          setDisplayText(currentWord.slice(0, charIndex - 1));
          setCharIndex(charIndex - 1);
        } else {
          setWordIndex((wordIndex + 1) % allWords.length);
          setPhase("typing");
        }
      }
    }, phase === "pause" ? pauseDelay : phase === "deleting" ? deleteSpeed : duration);

    return () => clearTimeout(timeout);
  }, [phase, charIndex, wordIndex, allWords, duration, deleteSpeed, pauseDelay, loop]);

  const cursorChar = cursorStyle === "block" ? "▌" : cursorStyle === "underscore" ? "_" : "|";

  return (
    <span className={cn("inline-block", className)}>
      {displayText}
      {showCursor && (
        <span className="animate-blink-cursor ml-0.5">{cursorChar}</span>
      )}
    </span>
  );
}
