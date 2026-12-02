"use client";

import { useEffect } from "react";
import { useCase } from "./progress";

// Shows unlocked achievements one at a time, bottom-right.
export default function AchievementToast() {
  const { toasts, dismissToast } = useCase();
  const current = toasts[0];

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(dismissToast, 5500);
    return () => window.clearTimeout(timer);
  }, [current, dismissToast]);

  return (
    <div className="toast-region" aria-live="polite">
      {current ? (
        <div key={current.id} className="toast" role="status">
          <span className="toast-trophy" aria-hidden="true">
            ★
          </span>
          <div className="min-w-0">
            <p className="f-comic toast-kicker">Achievement unlocked</p>
            <p className="font-bold">{current.title}</p>
            <p className="text-sm opacity-80">{current.description}</p>
          </div>
          <button type="button" className="toast-close" onClick={dismissToast} aria-label="Dismiss achievement">
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}
