"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

export function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="field">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// Numbers, percentages, durations and "230x"-style multipliers, but not digits inside words like "Route2Uni".
const METRIC = /(?<![A-Za-z\d])(~?\d(?:[\d,.]*\d)?(?:\s?(?:ms|s|x|%)|[MK]?\+)?)(?![A-Za-z\d])/;

// Marks the figures in a sentence with a highlighter, so the evidence jumps out.
export function Highlight({ text }: { text: string }) {
  const parts = text.split(METRIC);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="hl">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

type StampProps = {
  label: string;
  tone: "red" | "green" | "blue" | "uv";
  animate?: boolean;
  className?: string;
};

// A rubber stamp. With `animate`, it slams down when it first appears.
export function Stamp({ label, tone, animate = false, className = "" }: StampProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!animate || !el || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      el,
      { opacity: 0, scale: 2.4, rotate: -30 },
      { opacity: 0.9, scale: 1, rotate: -12, duration: 0.3, ease: "back.out(2)" }
    );
    return () => {
      tween.kill();
    };
  }, [animate]);

  return (
    <span ref={ref} className={`stamp stamp-${tone} ${className}`} aria-hidden="true">
      {label}
    </span>
  );
}
