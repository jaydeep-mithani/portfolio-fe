"use client";

import { useEffect } from "react";
import { useCase } from "./progress";

// Shows unlocked achievements one at a time, bottom-right.
export default function AchievementToast() {
  const { toasts, dismissToast } = useCase();
  const current = toasts[0];

  useEffect(() => {
    if (!current) return;
    let timer: number | undefined;
    // Following a link opens another tab, so the clock only runs while this page can be seen.
    const run = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(dismissToast, 5500);
    };
    run();
    document.addEventListener("visibilitychange", run);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", run);
    };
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
