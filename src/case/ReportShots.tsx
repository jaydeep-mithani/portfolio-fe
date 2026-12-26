"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import type { KeyScreen } from "./keyEvidence";
import { Stamp } from "./ui";

type ReportShotsProps = {
  shots: KeyScreen[];
  /** Which picture the report opens at. */
  start: number;
  /** Opened for the first time, so the stamp slams down. */
  fresh: boolean;
};

// The report's pictures of the key evidence: one at a time, with the rest underneath to choose from.
export default function ReportShots({ shots, start, fresh }: ReportShotsProps) {
  const [at, setAt] = useState(start);
  const picks = useRef<(HTMLButtonElement | null)[]>([]);
  const shot = shots[at];

  // On the small pictures, the arrow keys choose a picture instead of moving to the next item.
  const onArrow = (event: KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.stopPropagation();
    const next = (at + step + shots.length) % shots.length;
    setAt(next);
    picks.current[next]?.focus();
  };

  return (
    <div className="shots">
      {/* On the paper, because the ink would vanish on the dark pictures. */}
      <Stamp label="Inspected" tone="green" animate={fresh} className="shots-stamp" />
      <div className="shot-main">
        <Image src={shot.wide} alt={shot.alt} fill sizes="(min-width: 768px) 690px, 90vw" />
      </div>
      <p className="shot-caption" aria-live="polite">
        {shot.caption}
      </p>
      <div className="shot-picks" role="group" aria-label="Pictures of the app" onKeyDown={onArrow}>
        {shots.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              picks.current[i] = el;
            }}
            type="button"
            className="shot-pick"
            onClick={() => setAt(i)}
            aria-label={item.label}
            aria-current={i === at}
          >
            <Image src={item.wide} alt="" fill sizes="130px" />
          </button>
        ))}
      </div>
    </div>
  );
}
