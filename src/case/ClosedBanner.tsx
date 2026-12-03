"use client";

import { EXHIBITS, useCase, type ExhibitId } from "./progress";
import { Stamp } from "./ui";

type ClosedBannerProps = {
  exhibit: ExhibitId;
  headline: string;
  animate: boolean;
};

// Shown when an exhibit is fully verified: the tally so far, and where to go next.
export default function ClosedBanner({ exhibit, headline, animate }: ClosedBannerProps) {
  const { exhibits } = useCase();
  const verified = EXHIBITS.filter((e) => exhibits.includes(e.id)).length;
  const nextOpen = EXHIBITS.find((e) => e.target && !exhibits.includes(e.id));
  const sealed = EXHIBITS.filter((e) => !e.target).length;

  const whatsNext = nextOpen
    ? `Exhibit ${nextOpen.id} is still open.`
    : sealed === 1
      ? "The last one stays sealed while the investigation continues."
      : sealed > 1
        ? `The other ${sealed} stay sealed while the investigation continues.`
        : "Case closed.";

  return (
    <div className="closed-banner paper mt-20 text-center">
      <Stamp label={`Exhibit ${exhibit} verified`} tone="green" animate={animate} className="text-lg sm:text-3xl" />
      <p className="mt-10 text-lg font-bold">{headline}</p>
      <p className="mt-1">
        {verified} of {EXHIBITS.length} exhibits verified. {whatsNext}
      </p>
      <a href={nextOpen?.target ?? "#case-board"} className="btn-comic btn-small mt-6">
        {nextOpen ? `On to Exhibit ${nextOpen.id}` : "Back to the evidence"}
      </a>
    </div>
  );
}
