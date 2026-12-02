"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useMemo, useRef, useState } from "react";
import { techStack } from "@/constants/data";
import ClosedBanner from "./ClosedBanner";
import { prefersReducedMotion } from "./motion";
import { useCase, type Achievement } from "./progress";
import type { CaseJob, CaseProject } from "./types";
import { Stamp } from "./ui";

type Tech = (typeof techStack)[number];
type Citation = { label: string; href: string };

// Sample trays, by the tech ids in src/constants/data.ts. Anything not listed lands in "Other traces".
const TRAY_PLAN = [
  { id: "frontend", label: "Frontend", ids: ["react", "nextjs", "typescript", "js", "tailwind", "scss", "mui", "bootstrap"] },
  { id: "backend", label: "Backend & data", ids: ["nodejs", "express", "rails", "graphql", "postgresql", "mongodb"] },
  { id: "cloud", label: "Cloud & DevOps", ids: ["docker", "kubernetes", "gcp", "git"] },
  { id: "testing", label: "Testing", ids: ["reacttestinglibrary", "jest", "cypress"] },
  { id: "tools", label: "Tools & design", ids: ["claude", "ps", "ai"] },
];

// Other names a trace goes by in the job records and project skill lists.
const ALIASES: Record<string, string[]> = {
  js: ["JavaScript"],
  gcp: ["Google Cloud", "GCP"],
  git: ["GitHub", "GitLab"],
  tailwind: ["Tailwind CSS", "Tailwind"],
  mui: ["Material UI", "MUI"],
  express: ["Express.js"],
  rails: ["Ruby on Rails", "Rails"],
  postgresql: ["PostgreSQL", "Postgres"],
  claude: ["Claude Code"],
};

const HOLD_MS = 1400;

const LAB_RESULTS: Achievement = {
  id: "lab-results",
  title: "Lab Results Are In",
  description: "Prints lifted and every tray analyzed. Exhibit D is closed.",
};

const namesFor = (tech: Tech) => [tech.title, ...(ALIASES[tech.id] ?? [])];
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Where a trace turns up: job records that mention it, and projects that list it as a skill.
function citationsFor(tech: Tech, jobs: CaseJob[], projects: CaseProject[]): Citation[] {
  const names = namesFor(tech);
  const patterns = names.map((name) => new RegExp(`(^|[^A-Za-z0-9])${escapeRegExp(name)}(?![A-Za-z0-9])`));
  const records = jobs.flatMap((job, i) => {
    const text = [job.role, job.context ?? "", ...job.points].join(" ");
    return patterns.some((pattern) => pattern.test(text))
      ? [{ label: `Record B-${i + 1} · ${job.company}`, href: `#record-${job.id}` }]
      : [];
  });
  const lower = names.map((name) => name.toLowerCase());
  const items = projects.flatMap((project, i) =>
    project.skills.some((skill) => lower.includes(skill.toLowerCase()))
      ? [{ label: `Evidence C-${i + 1} · ${project.title}`, href: `#evidence-${project.id}` }]
      : []
  );
  return [...records, ...items];
}

export default function ForensicsExhibit({ jobs, projects }: { jobs: CaseJob[]; projects: CaseProject[] }) {
  const { records, hydrated, verifyRecord, verifyExhibit, unlock } = useCase();

  const trays = useMemo(() => {
    const byId = new Map(techStack.map((tech): [string, Tech] => [tech.id, tech]));
    const planned = new Set(TRAY_PLAN.flatMap((tray) => tray.ids));
    const built = TRAY_PLAN.map((tray) => ({
      id: tray.id,
      label: tray.label,
      items: tray.ids.flatMap((id) => (byId.has(id) ? [byId.get(id) as Tech] : [])),
    }));
    const other = techStack.filter((tech) => !planned.has(tech.id));
    return [...built, ...(other.length ? [{ id: "other", label: "Other traces", items: other }] : [])].filter(
      (tray) => tray.items.length > 0
    );
  }, []);

  const citations = useMemo(
    () => new Map(techStack.map((tech): [string, Citation[]] => [tech.id, citationsFor(tech, jobs, projects)])),
    [jobs, projects]
  );

  // The most-cited trace: the "prime suspect".
  const prime = useMemo(
    () =>
      techStack.reduce((best, tech) =>
        (citations.get(tech.id)?.length ?? 0) > (citations.get(best.id)?.length ?? 0) ? tech : best
      ),
    [citations]
  );
  const primeCount = citations.get(prime.id)?.length ?? 0;

  const lifted = records.includes("D:prints");
  const analyzed = trays.filter((tray) => records.includes(`D:${tray.id}`)).map((tray) => tray.id);
  const done = lifted && analyzed.length === trays.length;
  const primeTray = trays.find((tray) => tray.items.some((tech) => tech.id === prime.id));
  const primeKnown = primeTray ? analyzed.includes(primeTray.id) : false;

  const [selected, setSelected] = useState<string | null>(null);
  const [revealing, setRevealing] = useState<string[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const previous = useRef<boolean | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const before = previous.current;
    previous.current = done;
    if (done) {
      verifyExhibit("D");
      unlock(LAB_RESULTS);
      // Only celebrate when it was finished just now, not when restoring a finished case.
      if (before === false) setCelebrate(true);
    } else {
      setCelebrate(false);
    }
  }, [hydrated, done, unlock, verifyExhibit]);

  const analyze = (trayId: string) => {
    setRevealing((list) => [...list, trayId]);
    verifyRecord(`D:${trayId}`);
  };

  const select = (tech: Tech) => {
    setSelected((current) => (current === tech.id ? null : tech.id));
    if (tech.id === prime.id) {
      unlock({
        id: "prime-suspect",
        title: "Prime Suspect",
        description: `${prime.title} turns up in more places than any other trace.`,
      });
    }
  };

  const hint = !lifted
    ? "Press and hold the scanner to lift the prints."
    : analyzed.length < trays.length
      ? "Analyze each tray, then click a sample to see where else it turns up."
      : "Analysis complete. Every trace is on file.";

  return (
    <section id="exhibit-d" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-28 pt-6" aria-labelledby="exhibit-d-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="caption f-comic">Exhibit D</p>
          <h2 id="exhibit-d-title" className="f-comic mt-4 text-4xl sm:text-6xl">
            Forensics
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed opacity-90">
            What does the code say about the subject? Lift the prints, then put each sample tray under the lamp.
          </p>
        </div>
        <p className="note f-marker max-w-xs">Every trace links back to where it was found. Follow the prints.</p>
      </div>

      <div className="lab-top mt-12">
        <div className="flex flex-col items-center">
          <PrintScanner lifted={lifted} onLift={() => verifyRecord("D:prints")} />
          <p className="mt-4 text-center text-sm" aria-live="polite">
            {lifted ? `Prints lifted · ${techStack.length} traces` : "Press and hold to lift the prints"}
          </p>
        </div>

        <div className="lab-readout">
          <p className="f-stamp text-xs tracking-[0.25em]">Lab readout</p>
          <ul className="mt-4 grid gap-2">
            <li>› Prints: {lifted ? `lifted, ${techStack.length} traces` : "not lifted"}</li>
            <li>
              › Trays analyzed: {analyzed.length} of {trays.length}
            </li>
            <li>
              › Most-cited trace:{" "}
              {primeKnown ? `${prime.title}, seen in ${primeCount} places` : "unknown until its tray is analyzed"}
            </li>
          </ul>
          <p className="mt-5 text-sm opacity-80">{hint}</p>
        </div>
      </div>

      <div className="trays mt-10">
        {trays.map((tray, t) => {
          const isAnalyzed = analyzed.includes(tray.id);
          const fresh = revealing.includes(tray.id);
          const picked = tray.items.find((tech) => tech.id === selected);
          const pickedCites = picked ? (citations.get(picked.id) ?? []) : [];
          return (
            <section
              key={tray.id}
              className={`tray${t === 0 ? " tray-wide" : ""}${isAnalyzed ? " is-analyzed" : ""}`}
              aria-labelledby={`tray-${tray.id}`}
            >
              <h3 id={`tray-${tray.id}`} className="f-stamp text-xs tracking-[0.2em]">
                Tray {t + 1} · {tray.label} · {tray.items.length} samples
              </h3>
              {isAnalyzed ? <Stamp label="Analyzed" tone="uv" animate={fresh} className="tray-stamp" /> : null}

              <ul className="tray-grid mt-4">
                {tray.items.map((tech, i) =>
                  isAnalyzed ? (
                    <li key={tech.id}>
                      <button
                        type="button"
                        className={`sample${fresh ? " is-fresh" : ""}${selected === tech.id ? " is-selected" : ""}`}
                        style={fresh ? { animationDelay: `${i * 90}ms` } : undefined}
                        onClick={() => select(tech)}
                        aria-pressed={selected === tech.id}
                      >
                        <TechIcon tech={tech} />
                        <span>{tech.title}</span>
                      </button>
                    </li>
                  ) : (
                    <li key={tech.id} aria-hidden="true">
                      <span className="sample is-hidden">
                        <TechIcon tech={tech} />
                        <span>Unidentified</span>
                      </span>
                    </li>
                  )
                )}
              </ul>

              {isAnalyzed ? null : (
                <>
                  <p className="sr-only">{tray.items.length} unidentified samples.</p>
                  <button
                    type="button"
                    className="btn-comic btn-small mt-5"
                    onClick={() => analyze(tray.id)}
                    disabled={!lifted}
                  >
                    {lifted ? "Analyze tray" : "Lift the prints first"}
                  </button>
                </>
              )}

              {picked ? (
                <div className="lab-result" role="region" aria-label={`Lab result: ${picked.title}`}>
                  <p className="f-stamp text-xs tracking-[0.2em]">Lab result</p>
                  <p className="mt-1 text-lg font-bold">{picked.title}</p>
                  {pickedCites.length ? (
                    <>
                      <p className="mt-2 text-sm">
                        Seen in {pickedCites.length} {pickedCites.length === 1 ? "place" : "places"}:
                      </p>
                      <ul className="mt-2 grid gap-1 text-sm">
                        {pickedCites.map((cite) => (
                          <li key={cite.href}>
                            <a href={cite.href} className="idv-link">
                              {cite.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="mt-2 text-sm">Part of the subject&apos;s toolkit.</p>
                  )}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      {done ? <ClosedBanner exhibit="D" headline="The prints match." animate={celebrate} /> : null}
    </section>
  );
}

function TechIcon({ tech }: { tech: Tech }) {
  const Custom = tech.customIcon;
  return (
    <span className="sample-icon" aria-hidden="true">
      {tech.icon && !tech.custom ? (
        <FontAwesomeIcon icon={tech.icon} className={`${tech.color} text-3xl`} />
      ) : Custom ? (
        <Custom width="34px" height="34px" className="" />
      ) : null}
    </span>
  );
}

// Concentric, broken ridges clipped to a fingertip: a fingerprint drawn entirely in code.
const RIDGES = Array.from({ length: 13 }, (_, i) => ({
  rx: 4 + i * 4.4,
  ry: 5 + i * 5.6,
  dash: `${16 + ((i * 7) % 13)} ${2 + ((i * 3) % 4)}`,
  offset: (i * 11) % 23,
  tilt: (i % 3) - 1,
}));

function Ridges() {
  return (
    <>
      {RIDGES.map((ridge, i) => (
        <ellipse
          key={i}
          cx="60"
          cy="80"
          rx={ridge.rx}
          ry={ridge.ry}
          strokeDasharray={ridge.dash}
          strokeDashoffset={ridge.offset}
          transform={`rotate(${ridge.tilt} 60 80)`}
        />
      ))}
    </>
  );
}

// Press and hold (mouse, touch, or Space/Enter) to "develop" the print under UV light.
function PrintScanner({ lifted, onLift }: { lifted: boolean; onLift: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const reveal = useRef<SVGRectElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const progress = useRef(0);
  const holding = useRef(false);
  const frame = useRef<number | null>(null);
  const last = useRef(0);
  const [isHolding, setIsHolding] = useState(false);

  const paint = (p: number) => {
    button.current?.style.setProperty("--p", p.toFixed(3));
    reveal.current?.setAttribute("y", String(150 - 150 * p));
    reveal.current?.setAttribute("height", String(150 * p));
    if (readout.current) readout.current.textContent = `${Math.round(p * 100)}%`;
  };

  useEffect(() => {
    if (lifted) {
      progress.current = 1;
      paint(1);
    }
  }, [lifted]);

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    []
  );

  const loop = (time: number) => {
    const dt = last.current ? time - last.current : 16;
    last.current = time;
    progress.current = Math.min(1, Math.max(0, progress.current + (holding.current ? dt / HOLD_MS : -dt / 450)));
    paint(progress.current);
    if (progress.current >= 1) {
      frame.current = null;
      holding.current = false;
      setIsHolding(false);
      onLift();
      return;
    }
    if (!holding.current && progress.current <= 0) {
      frame.current = null;
      return;
    }
    frame.current = requestAnimationFrame(loop);
  };

  const start = () => {
    if (lifted || holding.current) return;
    if (prefersReducedMotion()) {
      progress.current = 1;
      paint(1);
      onLift();
      return;
    }
    holding.current = true;
    setIsHolding(true);
    if (frame.current === null) {
      last.current = 0;
      frame.current = requestAnimationFrame(loop);
    }
  };

  const stop = () => {
    if (!holding.current) return;
    holding.current = false;
    setIsHolding(false);
  };

  return (
    <button
      ref={button}
      type="button"
      className={`scanner${isHolding ? " is-holding" : ""}${lifted ? " is-lifted" : ""}`}
      onPointerDown={(event) => {
        // Capture keeps the hold going if the finger drifts; it can throw on some devices, which isn't fatal.
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {}
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={(event) => {
        if ((event.key === " " || event.key === "Enter") && !event.repeat) {
          event.preventDefault();
          start();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === " " || event.key === "Enter") stop();
      }}
      onContextMenu={(event) => event.preventDefault()}
      aria-label={lifted ? "Fingerprints lifted" : "Press and hold to lift the fingerprints"}
      aria-disabled={lifted}
    >
      <svg viewBox="0 0 120 150" aria-hidden="true">
        <defs>
          <clipPath id="print-shape">
            <ellipse cx="60" cy="78" rx="50" ry="66" />
          </clipPath>
          <clipPath id="print-reveal">
            <rect ref={reveal} x="0" y="150" width="120" height="0" />
          </clipPath>
        </defs>
        <g clipPath="url(#print-shape)" fill="none" strokeWidth="2.6" strokeLinecap="round">
          <g className="print-base">
            <Ridges />
          </g>
          <g className="print-lit" clipPath="url(#print-reveal)">
            <Ridges />
          </g>
        </g>
      </svg>
      <span className="scan-line" aria-hidden="true" />
      <span className="scan-readout f-stamp" aria-hidden="true">
        <span ref={readout}>{lifted ? "100%" : "0%"}</span>
      </span>
    </button>
  );
}
