import { useEffect, useState } from "react";

// A spot on the page: the id of a section, and how far below the top of the screen it sits.
type Place = { id: string; top: number };

const PLACE_KEY = "jm-case-place-v1";
// Long enough for the last exhibits to load on a slow connection.
const SETTLE_MS = 10_000;
// Signs that the visitor has taken over. "click" covers screen readers, which can skip the others.
const TAKEOVER = ["wheel", "pointerdown", "keydown", "click"] as const;

// Saved results open up a moment after the page loads and push everything below them down, so a
// returning visitor would end up exhibits away from the one they linked to or were reading. This
// holds their place until the page has settled or they take over.
export function useKeepPlace() {
  // The exhibits are in the page's HTML before React starts. If they aren't there yet, the visitor is
  // coming back from the classic site, and their place is already being restored.
  const [openedHere] = useState(
    () => typeof document !== "undefined" && document.getElementById("exhibit-a") !== null
  );

  useEffect(() => {
    document.addEventListener("visibilitychange", savePlace);
    window.addEventListener("pagehide", savePlace);
    return () => {
      document.removeEventListener("visibilitychange", savePlace);
      window.removeEventListener("pagehide", savePlace);
    };
  }, []);

  useEffect(() => {
    const place = openedHere ? startingPlace() : undefined;
    if (!place) return;

    let height = document.body.offsetHeight;
    const observer = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      const top = document.getElementById(place.id)?.getBoundingClientRect().top;
      if (top !== undefined) window.scrollBy({ top: top - place.top, behavior: "instant" });
    });

    let frame = 0;
    let timer = 0;
    const cancelWait = () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
    // Browsers don't draw background tabs, so the wait starts when the visitor first sees the page, and
    // starts over if they leave it and come back.
    const wait = () => {
      cancelWait();
      frame = window.requestAnimationFrame(() => {
        timer = window.setTimeout(stop, SETTLE_MS);
      });
    };
    const stop = () => {
      cancelWait();
      observer.disconnect();
      document.removeEventListener("visibilitychange", wait);
      TAKEOVER.forEach((type) => window.removeEventListener(type, stop, true));
    };

    wait();
    observer.observe(document.body);
    document.addEventListener("visibilitychange", wait);
    TAKEOVER.forEach((type) => window.addEventListener(type, stop, { capture: true, passive: true }));
    return stop;
  }, [openedHere]);
}

// After a reload the visitor belongs where they were and, after following a link, at what it points to.
function startingPlace(): Place | undefined {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (visit && visit.type !== "navigate") return savedPlace();

  const linked = document.getElementById(window.location.hash.slice(1));
  if (!linked) return undefined;
  const margin = parseFloat(getComputedStyle(linked).scrollMarginTop) || 0;
  // The browser brings a linked exhibit up to its margin. Any higher, and the visitor has scrolled on.
  return linked.getBoundingClientRect().top < margin - 1 ? undefined : { id: linked.id, top: margin };
}

function savePlace() {
  // The visitor is in the last section that starts in the top half of the screen. At the cover there
  // is none, and none is needed: nothing above it moves.
  const place = [...document.querySelectorAll("main > section[id]")]
    .map((section): Place => ({ id: section.id, top: section.getBoundingClientRect().top }))
    .filter(({ top }) => top < window.innerHeight / 2)
    .pop();
  try {
    window.sessionStorage.setItem(PLACE_KEY, JSON.stringify(place ?? null));
  } catch {
    // Storage is blocked, so there are no saved results to make room for either.
  }
}

function savedPlace(): Place | undefined {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(PLACE_KEY) ?? "null") as Partial<Place> | null;
    if (typeof saved?.id === "string" && typeof saved.top === "number") return { id: saved.id, top: saved.top };
  } catch {
    // Blocked or unreadable, which is the same as having none.
  }
  return undefined;
}
