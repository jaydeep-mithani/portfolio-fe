"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import ClosedBanner from "./ClosedBanner";
import IdCard from "./IdCard";
import { prefersReducedMotion } from "./motion";
import { useCase, type Achievement } from "./progress";
import type { CaseIdentity } from "./types";
import { Stamp } from "./ui";

type Check = {
  id: string;
  title: string;
  logs: string[];
  paper: boolean;
  result: ReactNode;
};

const KNOW_YOUR_CANDIDATE: Achievement = {
  id: "know-your-candidate",
  title: "Know Your Candidate",
  description: "All four identity checks passed. Exhibit A is closed.",
};

const FINE_PRINT: Achievement = {
  id: "fine-print",
  title: "Fine Print",
  description: "You decoded the machine-readable zone. Almost nobody does.",
};

const LINE_DELAY = 520;

// The same checks an identity-verification platform runs, each unlocking a piece of the story.
function buildChecks(identity: CaseIdentity): Check[] {
  const school = identity.education[0]?.school ?? "University records";
  return [
    {
      id: "A:document",
      title: "Document authenticity",
      logs: [
        "Reading machine-readable zone… valid",
        "Checking hologram… present",
        identity.photo ? "Photo… on file" : "Photo… withheld",
      ],
      paper: true,
      result: (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p>The ID card is genuine: machine-readable zone, hologram and fields all check out.</p>
          <Stamp label="Authentic" tone="blue" className="text-base" />
        </div>
      ),
    },
    {
      id: "A:education",
      title: "Education records",
      logs: ["Querying university records…", `${school}… ${identity.education.length} records found`, "Degrees… confirmed"],
      paper: true,
      result: (
        <ul className="grid gap-3">
          {identity.education.map((entry) => (
            <li key={entry.id}>
              <p className="font-bold">{entry.degree}</p>
              <p className="text-sm opacity-80">
                {entry.school} · {entry.years}
              </p>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "A:footprint",
      title: "Digital footprint",
      logs: [
        "Searching public profiles…",
        `${identity.links.map((link) => link.label).join(", ")}… found`,
        "Handles match the subject",
      ],
      paper: true,
      result: (
        <ul className="grid gap-2">
          {identity.links.map((link) => (
            <li key={link.id}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="idv-link">
                <span className="font-bold">{link.label}</span>: {link.handle} ↗
              </a>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "A:statement",
      title: "Subject statement",
      logs: ["Opening the interview room…", "Recording the subject's statement…", "Transcript ready"],
      paper: false,
      result: (
        <figure>
          <blockquote className="bubble">
            <p>{identity.statement}</p>
          </blockquote>
          <figcaption className="mt-7 text-sm">— the subject, on the record</figcaption>
        </figure>
      ),
    },
  ];
}

export default function IdentityExhibit({ identity }: { identity: CaseIdentity }) {
  const { records, hydrated, verifyRecord, verifyExhibit, unlock } = useCase();
  const checks = useMemo(() => buildChecks(identity), [identity]);
  const total = checks.length;
  const done = checks.filter((check) => records.includes(check.id)).length;
  const upcoming = checks.find((check) => !records.includes(check.id));
  const confidence = Math.round((done / total) * 100);

  const [running, setRunning] = useState<string | null>(null);
  const [lines, setLines] = useState<string[]>([]);
  // Checks passed during this visit, so only their stamps and results animate in.
  const [fresh, setFresh] = useState<string[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const timers = useRef<number[]>([]);
  const previous = useRef<number | null>(null);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const before = previous.current;
    previous.current = done;
    if (done === total) {
      verifyExhibit("A");
      unlock(KNOW_YOUR_CANDIDATE);
      // Only celebrate when it was finished just now, not when restoring a finished case.
      if (before !== null && before < total) setCelebrate(true);
    } else {
      setCelebrate(false);
    }
  }, [hydrated, done, total, unlock, verifyExhibit]);

  const run = (check: Check) => {
    if (running) return;
    const finish = () => {
      setRunning(null);
      setLines([]);
      setFresh((list) => [...list, check.id]);
      verifyRecord(check.id);
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    setRunning(check.id);
    setLines([]);
    check.logs.forEach((line, i) => {
      timers.current.push(window.setTimeout(() => setLines((shown) => [...shown, line]), 300 + i * LINE_DELAY));
    });
    timers.current.push(window.setTimeout(finish, 300 + check.logs.length * LINE_DELAY + 250));
  };

  const runningTitle = checks.find((check) => check.id === running)?.title;

  return (
    <section id="exhibit-a" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-28 pt-6" aria-labelledby="exhibit-a-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="caption f-comic">Exhibit A</p>
          <h2 id="exhibit-a-title" className="f-comic mt-4 text-4xl sm:text-6xl">
            Identity
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed opacity-90">
            Is this candidate who they claim to be? Run the same checks an identity-verification platform would, one
            at a time.
          </p>
        </div>
        <p className="note f-marker max-w-xs">
          The subject spent 2026 building identity verification software. Let&apos;s see if they pass their own checks.
        </p>
      </div>

      <div className="idv-grid mt-12">
        <IdCard
          identity={identity}
          authentic={records.includes("A:document")}
          authenticNow={fresh.includes("A:document")}
          verified={done === total}
          verifiedNow={celebrate}
          onDecode={() => unlock(FINE_PRINT)}
        />

        <div className="idv-console">
          <div className="idv-head flex items-center justify-between gap-3">
            <span className="f-stamp text-xs tracking-[0.25em]">IDV console · KYC mode</span>
            <span className="idv-live" aria-hidden="true">
              ● Live
            </span>
          </div>

          <div className="px-4 pt-4">
            <p>
              Subject: {identity.lastName.toUpperCase()}, {identity.firstName.toUpperCase()}
            </p>
            <div className="idv-meter mt-3" aria-hidden="true">
              <div className="idv-meter-fill" style={{ width: `${confidence}%` }} />
            </div>
            <p className="mt-2 text-xs opacity-80">Identity confidence: {confidence}%</p>
            <p className="sr-only" aria-live="polite">
              {runningTitle ? `Running check: ${runningTitle}` : `${done} of ${total} identity checks passed`}
            </p>
          </div>

          <ol className="mt-4">
            {checks.map((check, i) => {
              const passed = records.includes(check.id);
              const isRunning = running === check.id;
              const status = passed ? "passed" : isRunning ? "running" : "pending";
              return (
                <li key={check.id} className={`idv-step idv-${status}`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="idv-step-title">
                      <span className="opacity-50">{String(i + 1).padStart(2, "0")}</span> {check.title}
                    </p>
                    <span className="idv-pill">{status}</span>
                  </div>

                  {isRunning ? (
                    <ul className="idv-log mt-3" aria-hidden="true">
                      {lines.map((line) => (
                        <li key={line}>› {line}</li>
                      ))}
                      <li className="idv-cursor">▍</li>
                    </ul>
                  ) : null}

                  {passed ? (
                    <div
                      className={`idv-result mt-3${check.paper ? " paper" : ""}${
                        fresh.includes(check.id) ? " idv-result-new" : ""
                      }`}
                    >
                      {check.result}
                    </div>
                  ) : null}

                  {!passed && !running && upcoming?.id === check.id ? (
                    <button
                      type="button"
                      className="btn-comic btn-small mt-4"
                      onClick={() => run(check)}
                      aria-label={`Run check: ${check.title}`}
                    >
                      Run check
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {done === total ? <ClosedBanner exhibit="A" headline="Identity confirmed." animate={celebrate} /> : null}
    </section>
  );
}
