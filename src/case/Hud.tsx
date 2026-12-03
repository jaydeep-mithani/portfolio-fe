"use client";

import Link from "next/link";
import { CLASSIC_HREF, RESUME_FILENAME, RESUME_HREF } from "./links";
import { EXHIBITS, useCase } from "./progress";

// Always-visible bar: case progress, plus the recruiter fast lane (resume and classic site).
export default function Hud() {
  const { exhibits } = useCase();
  const count = EXHIBITS.filter((exhibit) => exhibits.includes(exhibit.id)).length;
  const closed = count === EXHIBITS.length;

  return (
    <header className="hud sticky top-0 z-50">
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-3 px-4">
        <span className="f-stamp hidden text-xs tracking-[0.25em] md:inline">Case IDV-2026-JM</span>
        <ol className="flex gap-1" aria-hidden="true">
          {EXHIBITS.map((exhibit) => {
            const on = exhibits.includes(exhibit.id);
            return (
              <li
                key={exhibit.id}
                className={`seg${on ? " seg-on" : ""}`}
                title={`Exhibit ${exhibit.id}: ${exhibit.title}${on ? " (verified)" : ""}`}
              >
                {exhibit.id}
              </li>
            );
          })}
        </ol>
        <span className="hidden text-xs opacity-80 sm:inline" aria-hidden="true">
          {closed ? "Case closed" : `${count}/${EXHIBITS.length} verified`}
        </span>
        <span className="sr-only">
          {closed
            ? `Case closed: all ${EXHIBITS.length} exhibits verified`
            : `${count} of ${EXHIBITS.length} exhibits verified`}
        </span>
        <nav className="ml-auto flex items-center gap-4 text-xs sm:text-sm" aria-label="Quick links">
          <a href={RESUME_HREF} download={RESUME_FILENAME} className="hud-link">
            Resume <span className="hidden sm:inline">(PDF)</span>
          </a>
          <Link href={CLASSIC_HREF} className="hud-link whitespace-nowrap">
            <span className="hidden sm:inline">Just the facts →</span>
            <span className="sm:hidden">Facts →</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
