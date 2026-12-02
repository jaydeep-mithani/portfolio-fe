"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./motion";
import { useCase, type Achievement } from "./progress";
import type { CaseJob } from "./types";
import { Field, Highlight, Stamp } from "./ui";

// Investigator's sticky notes, keyed by the job ids in src/constants/data.ts.
const NOTES: Record<string, string> = {
  techbulls: "230x faster?! Find out how.",
  xora: "The startup shut down, not the candidate. Founder's statement: Exhibit E.",
  hdm: "Led 3 junior devs on a US contract. Leadership: noted.",
  bonzark: "First job, and already 1M+ monthly users.",
};

const FIRST_STAMP: Achievement = {
  id: "first-stamp",
  title: "Rubber Stamp Rookie",
  description: "You verified your first record.",
};

const BACKGROUND_CHECK: Achievement = {
  id: "background-check",
  title: "Background Check",
  description: "All four employment records verified. Exhibit B is closed.",
};

export default function EmploymentRecords({ jobs }: { jobs: CaseJob[] }) {
  const { records, hydrated, verifyRecord, verifyExhibit, unlock } = useCase();
  const total = jobs.length;
  const done = jobs.filter((job) => records.includes(job.id)).length;
  const previous = useRef<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    const before = previous.current;
    previous.current = done;
    if (done >= 1) unlock(FIRST_STAMP);
    if (done === total) {
      verifyExhibit("B");
      unlock(BACKGROUND_CHECK);
      // Only celebrate when it was finished just now, not when restoring a finished case.
      if (before !== null && before < total) setCelebrate(true);
    } else {
      setCelebrate(false);
    }
  }, [hydrated, done, total, unlock, verifyExhibit]);

  return (
    <section id="exhibit-b" className="mx-auto max-w-4xl scroll-mt-16 px-4 pb-28 pt-6" aria-labelledby="exhibit-b-title">
      <p className="caption f-comic">Exhibit B</p>
      <h2 id="exhibit-b-title" className="f-comic mt-4 text-4xl sm:text-6xl">
        Employment records
      </h2>
      <p className="mt-3 max-w-2xl leading-relaxed opacity-90">
        Four employers. Cross-check each record against the evidence, and stamp the ones that hold up.
      </p>
      <p className="f-stamp mt-3 text-sm tracking-[0.2em] text-[color:var(--marker)]" aria-live="polite">
        {done} of {total} records verified
      </p>

      <div className="mt-12 flex flex-col gap-16">
        {jobs.map((job, index) => (
          <RecordCard
            key={job.id}
            job={job}
            index={index}
            verified={records.includes(job.id)}
            note={NOTES[job.id]}
            onVerified={() => verifyRecord(job.id)}
          />
        ))}
      </div>

      {done === total ? (
        <div className="closed-banner paper mt-20 text-center">
          <Stamp label="Exhibit B verified" tone="green" animate={celebrate} className="text-lg sm:text-3xl" />
          <p className="mt-10 text-lg font-bold">Background check complete.</p>
          <p className="mt-1">1 of 7 exhibits verified. The other six stay sealed while the investigation continues.</p>
          <a href="#case-board" className="btn-comic btn-small mt-6">
            Back to the evidence
          </a>
        </div>
      ) : null}
    </section>
  );
}

type RecordCardProps = {
  job: CaseJob;
  index: number;
  verified: boolean;
  note?: string;
  onVerified: () => void;
};

function RecordCard({ job, index, verified, note, onVerified }: RecordCardProps) {
  const [scanning, setScanning] = useState(false);
  const [justVerified, setJustVerified] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const crossCheck = () => {
    if (scanning || verified) return;
    const finish = () => {
      setScanning(false);
      setJustVerified(true);
      onVerified();
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    setScanning(true);
    timer.current = window.setTimeout(finish, 1300);
  };

  return (
    <article
      className={`record paper relative${scanning ? " scanning" : ""}`}
      style={{ transform: `rotate(${index % 2 === 0 ? -0.6 : 0.5}deg)` }}
      aria-labelledby={`record-${job.id}`}
    >
      <header className="record-head border-b-2 border-dashed pb-3">
        <h3 id={`record-${job.id}`} className="f-stamp text-sm tracking-[0.2em]">
          Employment record B-{index + 1}
        </h3>
      </header>

      <dl className="fields mt-5">
        <Field label="Employer" value={job.company} />
        <Field label="Position" value={job.role} />
        <Field label="Period" value={`${job.start} – ${job.end}`} />
        <Field label="Location" value={job.location} />
        {job.context ? <Field label="Context" value={job.context} /> : null}
      </dl>

      <h4 className="f-stamp mt-7 text-sm tracking-[0.2em]">Findings</h4>
      <ul className="findings mt-3">
        {job.points.map((point) => (
          <li key={point}>
            <Highlight text={point} />
          </li>
        ))}
      </ul>

      {/* The stamp lands right where the button was, so the visitor sees it happen. */}
      <div className="mt-7 flex min-h-[2.75rem] flex-wrap items-center gap-x-8 gap-y-4">
        {verified ? (
          <>
            <p className="verified-line">✓ Verified against the records</p>
            <span className="relative inline-block">
              <Stamp label="Verified" tone="green" animate={justVerified} className="record-stamp" />
              {justVerified ? (
                <span className="sfx record-sfx" aria-hidden="true">
                  Thunk!
                </span>
              ) : null}
            </span>
          </>
        ) : (
          <button type="button" className="btn-comic btn-small" onClick={crossCheck} disabled={scanning}>
            {scanning ? "Cross-checking…" : "Cross-check record"}
          </button>
        )}
      </div>

      {note ? (
        <aside className="note f-marker record-note" aria-label="Investigator's note">
          {note}
        </aside>
      ) : null}
    </article>
  );
}
