"use client";

import { EXHIBITS, useCase } from "./progress";
import { Stamp } from "./ui";

const TILT = [-2, 1.5, -1, 2, -1.5, 1, -2.5];

const OPEN = EXHIBITS.filter((exhibit) => exhibit.target).map((exhibit) => exhibit.id);
const OPEN_NOTE =
  OPEN.length === 1
    ? `Exhibit ${OPEN[0]} is open now.`
    : `Exhibits ${OPEN.slice(0, -1).join(", ")} and ${OPEN[OPEN.length - 1]} are open now.`;

export default function ExhibitBoard() {
  const { exhibits } = useCase();

  return (
    <section id="case-board" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-24" aria-labelledby="board-title">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="caption f-comic">The evidence</p>
          <h2 id="board-title" className="f-comic mt-4 text-4xl sm:text-6xl">
            Seven exhibits. One verdict.
          </h2>
        </div>
        <p className="note f-marker max-w-xs">Verify all seven to close the case. {OPEN_NOTE}</p>
      </div>

      <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {EXHIBITS.map((exhibit, i) => {
          const verified = exhibits.includes(exhibit.id);
          return (
            <li key={exhibit.id} className="exhibit-card paper" style={{ transform: `rotate(${TILT[i]}deg)` }}>
              <span className="pin" aria-hidden="true" />
              <p className="f-stamp text-xs tracking-[0.3em] opacity-70">Exhibit {exhibit.id}</p>
              <h3 className="f-comic mt-1 text-3xl leading-none">{exhibit.title}</h3>
              <p className="mt-2 text-sm leading-snug">{exhibit.subtitle}</p>
              <div className="mt-5">
                {verified ? (
                  <>
                    <Stamp label="Verified" tone="green" className="text-lg" />
                    <span className="sr-only">Verified</span>
                  </>
                ) : exhibit.target ? (
                  <a href={exhibit.target} className="btn-comic btn-small">
                    Investigate →
                  </a>
                ) : (
                  <span className="sealed-tape">Sealed · under investigation</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
