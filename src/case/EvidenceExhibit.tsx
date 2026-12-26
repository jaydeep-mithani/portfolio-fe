"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { CHAIN_OF_CUSTODY, FIELD_WORK } from "./achievements";
import ClosedBanner from "./ClosedBanner";
import { KEY_EVIDENCE } from "./keyEvidence";
import { useCase } from "./progress";
import ReportShots from "./ReportShots";
import SeizedDevice from "./SeizedDevice";
import type { CaseProject } from "./types";
import { Highlight, Stamp } from "./ui";

const TILT = [-1.5, 1, -0.5, 1.5, -1, 0.5];

// Investigator's notes, keyed by the project ids in src/constants/data.ts.
const NOTES: Record<string, string> = {
  missioncomplete: "No sign-up needed at the scene. Continue as a guest and look around.",
  hairhouse: "Australian retail client. Cross-reference: employment record B-4.",
  xora: "Same startup as record B-2. That proposal editor cut creation time 35–50%.",
  feportfolio: "Wait. Is this the classic version of the site you're on right now?",
  comiccorner: "A comic book app, in a case file drawn like a comic. Coincidence?",
  petpod: "Team project, still in early development, so the trail is code only.",
};

const recordId = (project: CaseProject) => `C:${project.id}`;
const isKey = (project: CaseProject) => project.id === KEY_EVIDENCE.projectId;

const traceSummary = (skills: string[]) =>
  skills.slice(0, 3).join(", ") + (skills.length > 3 ? ` +${skills.length - 3}` : "");

export default function EvidenceExhibit({ projects }: { projects: CaseProject[] }) {
  const { records, hydrated, verifyRecord, verifyExhibit, unlock } = useCase();
  const total = projects.length;
  const done = projects.filter((project) => records.includes(recordId(project))).length;

  const dialog = useRef<HTMLDialogElement>(null);
  const report = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  // The item being opened for the first time, so its INSPECTED stamp slams down.
  const [fresh, setFresh] = useState<string | null>(null);
  // Which picture of the key evidence its report opens at.
  const [shot, setShot] = useState(0);
  const [followedTrail, setFollowedTrail] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const previous = useRef<number | null>(null);

  // Keep the native dialog in step with state, and stop the page scrolling behind it.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (active !== null && !el.open) el.showModal();
    if (active === null && el.open) el.close();
    document.documentElement.style.overflow = active !== null ? "hidden" : "";
  }, [active]);

  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    []
  );

  // Each new item starts at the top of the report.
  useEffect(() => {
    if (active !== null) report.current?.scrollTo({ top: 0 });
  }, [active]);

  // Achievements wait until the report is closed; a modal would otherwise hide them.
  useEffect(() => {
    if (!hydrated || active !== null) return;
    if (followedTrail) {
      unlock(FIELD_WORK);
      setFollowedTrail(false);
    }
    const before = previous.current;
    previous.current = done;
    if (done === total) {
      verifyExhibit("C");
      unlock(CHAIN_OF_CUSTODY);
      // Only celebrate when it was finished just now, not when restoring a finished case.
      if (before !== null && before < total) setCelebrate(true);
    } else {
      setCelebrate(false);
    }
  }, [hydrated, active, done, total, followedTrail, unlock, verifyExhibit]);

  const inspect = (index: number, picture = 0) => {
    const id = recordId(projects[index]);
    setFresh(records.includes(id) ? null : id);
    setShot(picture);
    verifyRecord(id);
    setActive(index);
  };

  const close = () => setActive(null);

  // A click that lands on the dialog element itself is a click on the backdrop.
  const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close();
  };

  const onDialogKey = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (active === null) return;
    if (event.key === "ArrowRight" && active < total - 1) inspect(active + 1);
    if (event.key === "ArrowLeft" && active > 0) inspect(active - 1);
  };

  const current = active !== null ? projects[active] : null;

  return (
    <section id="exhibit-c" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-28 pt-6" aria-labelledby="exhibit-c-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="caption f-comic">Exhibit C</p>
          <h2 id="exhibit-c-title" className="f-comic mt-4 text-4xl sm:text-6xl">
            Physical evidence
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed opacity-90">
            {total} items recovered from the subject&apos;s work. The first was still running when it was found.
            Inspect it, then open each evidence bag.
          </p>
          <p className="f-stamp mt-3 text-sm tracking-[0.2em] text-[color:var(--marker)]" aria-live="polite">
            {done} of {total} items inspected
          </p>
        </div>
        <p className="note f-marker max-w-xs">Most items leave a trail: live demos and source code. Follow it.</p>
      </div>

      <ul className="evidence-grid mt-12">
        {projects.map((project, index) => {
          const inspected = records.includes(recordId(project));
          if (isKey(project)) {
            return (
              <li key={project.id} id={`evidence-${project.id}`} className="evidence-key">
                <SeizedDevice
                  project={project}
                  number={`C-${index + 1}`}
                  inspected={inspected}
                  onInspect={(picture) => inspect(index, picture)}
                  onVisit={() => setFollowedTrail(true)}
                />
              </li>
            );
          }
          return (
            <li key={project.id} id={`evidence-${project.id}`}>
              <button
                type="button"
                className={`evidence-bag${inspected ? " is-inspected" : ""}`}
                style={{ transform: `rotate(${TILT[index % TILT.length]}deg)` }}
                onClick={() => inspect(index)}
                aria-label={`Inspect evidence C-${index + 1}: ${project.title}${inspected ? " (inspected)" : ""}`}
              >
                <span className="bag-seal f-stamp" aria-hidden="true">
                  Evidence · do not tamper
                </span>
                <span className="bag-window" aria-hidden="true">
                  {project.thumbnail ? (
                    <Image
                      src={project.thumbnail}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                      className="bag-photo"
                    />
                  ) : (
                    <span className="bag-empty f-stamp">No photo</span>
                  )}
                  <span className="bag-sheen" />
                </span>
                <span className="evidence-tag paper" aria-hidden="true">
                  <span className="tag-no f-stamp">Evidence C-{index + 1}</span>
                  <span className="tag-title">{project.title}</span>
                  <span className="tag-traces">Traces: {traceSummary(project.skills)}</span>
                  <span className="tag-status">{inspected ? "Inspected" : "Sealed"}</span>
                </span>
                {inspected ? <Stamp label="Inspected" tone="green" className="bag-stamp" /> : null}
              </button>
            </li>
          );
        })}
      </ul>

      {done === total ? <ClosedBanner exhibit="C" headline="Every item accounted for." animate={celebrate} /> : null}

      <dialog
        ref={dialog}
        className="report-dialog"
        onClose={close}
        onClick={onDialogClick}
        onKeyDown={onDialogKey}
        aria-labelledby="report-title"
      >
        {current && active !== null ? (
          <article ref={report} className="report paper">
            <header className="report-head">
              <p className="f-stamp text-xs tracking-[0.25em]">
                Forensic report · <span className="whitespace-nowrap">Evidence C-{active + 1}</span>
              </p>
              <p className="text-xs opacity-70">
                Item {active + 1} of {total}
              </p>
            </header>
            <button type="button" className="report-close" onClick={close} aria-label="Close the report">
              ×
            </button>

            {/* Only the item's contents swap; the frame and buttons stay put, so keyboard focus survives. */}
            <div key={current.id} className="report-body">
              <h3 id="report-title" className="f-comic report-title text-3xl leading-none sm:text-5xl">
                {current.title}
              </h3>

              {isKey(current) ? (
                <ReportShots shots={KEY_EVIDENCE.screens} start={shot} fresh={fresh === recordId(current)} />
              ) : (
                <div className="report-photo">
                  {current.thumbnail ? (
                    <Image
                      src={current.thumbnail}
                      alt={`${current.title}, evidence photo`}
                      fill
                      sizes="(min-width: 768px) 700px, 90vw"
                    />
                  ) : (
                    <span className="bag-empty f-stamp">No photo on file</span>
                  )}
                  <Stamp
                    label="Inspected"
                    tone="green"
                    animate={fresh === recordId(current)}
                    className="report-stamp"
                  />
                </div>
              )}

              <h4 className="f-stamp text-sm tracking-[0.2em]">Findings</h4>
              <p className="mt-2 leading-relaxed">{current.description}</p>

              {isKey(current) ? (
                <>
                  <h4 className="f-stamp mt-6 text-sm tracking-[0.2em]">On the record</h4>
                  <ul className="findings mt-2">
                    {KEY_EVIDENCE.onRecord.map((fact) => (
                      <li key={fact}>
                        <Highlight text={fact} />
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              <h4 className="f-stamp mt-6 text-sm tracking-[0.2em]">Traces found</h4>
              <ul className="traces">
                {current.skills.map((skill) => (
                  <li key={skill} className="trace">
                    {skill}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                {current.url ? (
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-comic btn-small"
                    onClick={() => setFollowedTrail(true)}
                  >
                    Visit the scene ↗
                  </a>
                ) : null}
                {current.code ? (
                  <a
                    href={current.code}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost"
                    onClick={() => setFollowedTrail(true)}
                  >
                    Inspect the source ↗
                  </a>
                ) : null}
                {current.writeup ? (
                  <a
                    href={current.writeup}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost"
                    onClick={() => setFollowedTrail(true)}
                  >
                    Read how it was built ↗
                  </a>
                ) : null}
                {!current.url && !current.code && !current.writeup ? (
                  <p className="text-sm opacity-80">No public trail for this item.</p>
                ) : null}
              </div>

              {NOTES[current.id] ? (
                <aside className="note f-marker report-note" aria-label="Investigator's note">
                  {NOTES[current.id]}
                </aside>
              ) : null}
            </div>

            {/* aria-disabled rather than disabled, so a focused button keeps focus at the ends. */}
            <nav className="report-nav" aria-label="Evidence navigation">
              <button
                type="button"
                onClick={() => (active > 0 ? inspect(active - 1) : undefined)}
                aria-disabled={active === 0}
              >
                ← Previous
              </button>
              <button type="button" onClick={() => (active < total - 1 ? inspect(active + 1) : close())}>
                {active < total - 1 ? "Next item →" : "Back to the evidence"}
              </button>
            </nav>
          </article>
        ) : null}
      </dialog>
    </section>
  );
}
