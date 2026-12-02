"use client";

import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faDatabase,
  faFilePdf,
  faGem,
  faServer,
  faStore,
  faTableColumns,
  faUserSecret,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useMemo, useRef, useState } from "react";
import ClosedBanner from "./ClosedBanner";
import { prefersReducedMotion } from "./motion";
import { useCase, type Achievement } from "./progress";
import type { CaseJob } from "./types";
import { EXPERT_WITNESSES, type WitnessIcon } from "./witnesses";

const ICONS: Record<WitnessIcon, IconDefinition> = {
  query: faDatabase,
  rails: faGem,
  production: faServer,
  pdf: faFilePdf,
  kanban: faTableColumns,
  storefront: faStore,
};

type Witness = {
  id: string;
  name: string;
  human: boolean;
  icon: IconDefinition;
  statement: string;
  attribution: string | null;
  followUp: { question: string; answer: string } | null;
  corroboration: { label: string; href: string } | null;
};

const CREDIBLE_WITNESSES: Achievement = {
  id: "credible-witnesses",
  title: "Credible Witnesses",
  description: "Every witness interviewed. Exhibit E is closed.",
};

const LEADING_QUESTION: Achievement = {
  id: "leading-question",
  title: "Leading Question",
  description: "You asked a follow-up. The witness did not appreciate it.",
};

// '"The quote." — Who said it' -> { statement, attribution }
function parseQuote(quote: string) {
  const match = quote.match(/^\s*["“](.+)["”]\s*[—–-]\s*(.+)$/);
  return match
    ? { statement: match[1].trim(), attribution: match[2].trim() }
    : { statement: quote.trim(), attribution: null };
}

// One real human witness (the testimonial in the job data), then the scripted expert witnesses.
function buildWitnesses(jobs: CaseJob[]): Witness[] {
  const record = (jobId: string) => {
    const index = jobs.findIndex((job) => job.id === jobId);
    return index < 0 ? null : { label: `Record B-${index + 1} · ${jobs[index].company}`, href: `#record-${jobs[index].id}` };
  };

  const quoted = jobs.find((job) => job.quote);
  const human: Witness[] = [];
  if (quoted?.quote) {
    const { statement, attribution } = parseQuote(quoted.quote);
    human.push({
      id: "human",
      name: attribution ? `The ${attribution.split(",")[0].trim().toLowerCase()}` : "A colleague",
      human: true,
      icon: faUserSecret,
      statement,
      attribution,
      followUp: null,
      corroboration: record(quoted.id),
    });
  }

  const experts = EXPERT_WITNESSES.map((script) => ({
    id: script.id,
    name: script.name,
    human: false,
    icon: ICONS[script.icon],
    statement: script.statement,
    attribution: null,
    followUp: script.followUp,
    corroboration: record(script.jobId),
  }));

  return [...human, ...experts];
}

// Types a statement out a couple of characters at a time; tapping the bubble shows it all.
function useTypewriter(text: string) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCount(text.length);
      return;
    }
    setCount(0);
    const timer = window.setInterval(() => {
      setCount((shown) => {
        const next = Math.min(text.length, shown + 2);
        if (next >= text.length) window.clearInterval(timer);
        return next;
      });
    }, 30);
    return () => window.clearInterval(timer);
  }, [text]);

  return { shown: text.slice(0, count), done: count >= text.length, skip: () => setCount(text.length) };
}

export default function WitnessExhibit({ jobs }: { jobs: CaseJob[] }) {
  const { records, hydrated, verifyRecord, verifyExhibit, unlock } = useCase();
  const witnesses = useMemo(() => buildWitnesses(jobs), [jobs]);
  const total = witnesses.length;
  const heard = (witness: Witness) => records.includes(`E:${witness.id}`);
  const done = witnesses.filter(heard).length;

  const [active, setActive] = useState<number | null>(null);
  const [asked, setAsked] = useState<string[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const previous = useRef<number | null>(null);
  const room = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hydrated) return;
    const before = previous.current;
    previous.current = done;
    if (done === total) {
      verifyExhibit("E");
      unlock(CREDIBLE_WITNESSES);
      // Only celebrate when it was finished just now, not when restoring a finished case.
      if (before !== null && before < total) setCelebrate(true);
    } else {
      setCelebrate(false);
    }
  }, [hydrated, done, total, unlock, verifyExhibit]);

  const interview = (index: number) => {
    setActive(index);
    verifyRecord(`E:${witnesses[index].id}`);
    // Below the desktop layout the room sits under the lineup, so bring it into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() =>
        room.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" })
      );
    }
  };

  const ask = (witness: Witness) => {
    setAsked((list) => (list.includes(witness.id) ? list : [...list, witness.id]));
    unlock(LEADING_QUESTION);
  };

  // Next unheard witness after the current one, then any unheard one, then simply the next in line.
  const nextIndex = (() => {
    if (active === null) return 0;
    const after = witnesses.findIndex((witness, i) => i > active && !heard(witness));
    if (after >= 0) return after;
    const anyLeft = witnesses.findIndex((witness) => !heard(witness));
    return anyLeft >= 0 ? anyLeft : (active + 1) % total;
  })();

  const witness = active !== null ? witnesses[active] : null;

  return (
    <section id="exhibit-e" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-28 pt-6" aria-labelledby="exhibit-e-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="caption f-comic">Exhibit E</p>
          <h2 id="exhibit-e-title" className="f-comic mt-4 text-4xl sm:text-6xl">
            Witness statements
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed opacity-90">
            Only one witness is human. The rest are the systems the subject worked on, and they have opinions. Every
            statement is backed by the record it cites.
          </p>
          <p className="f-stamp mt-3 text-sm tracking-[0.2em] text-[color:var(--marker)]" aria-live="polite">
            {done} of {total} witnesses interviewed
          </p>
        </div>
        <p className="note f-marker max-w-xs">Witnesses talk more when you ask follow-up questions.</p>
      </div>

      <div className="witness-grid mt-12">
        <div className="lineup-wall">
          <ul className="lineup">
            {witnesses.map((entry, i) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className={`suspect${active === i ? " is-active" : ""}${heard(entry) ? " is-heard" : ""}`}
                  onClick={() => interview(i)}
                  aria-pressed={active === i}
                  aria-label={`Interview witness #${i + 1}: ${entry.name}${heard(entry) ? " (interviewed)" : ""}`}
                >
                  <span className="suspect-icon" aria-hidden="true">
                    <FontAwesomeIcon icon={entry.icon} />
                  </span>
                  <span className="placard" aria-hidden="true">
                    <span className="f-stamp">#{i + 1}</span> {entry.name}
                  </span>
                  {heard(entry) ? (
                    <span className="heard-tag" aria-hidden="true">
                      ✓ Heard
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div ref={room} className="interview-room">
          <span className="room-lamp" aria-hidden="true" />
          {witness && active !== null ? (
            <>
              <Interview
                key={witness.id}
                witness={witness}
                number={active + 1}
                asked={asked.includes(witness.id)}
                onAsk={() => ask(witness)}
              />
              {/* Outside the per-witness part, so keyboard focus stays on it between witnesses. */}
              <div className="room-footer">
                <span className="text-sm opacity-80">
                  {done} of {total} interviewed
                </span>
                <button type="button" className="btn-comic btn-small" onClick={() => interview(nextIndex)}>
                  Next witness →
                </button>
              </div>
            </>
          ) : (
            <div className="interview-empty">
              <p className="f-comic text-3xl">The room is empty.</p>
              <p className="mt-2 text-sm opacity-80">Pick a witness from the lineup to start the interview.</p>
            </div>
          )}
        </div>
      </div>

      {done === total ? <ClosedBanner exhibit="E" headline="The testimony holds up." animate={celebrate} /> : null}
    </section>
  );
}

type InterviewProps = {
  witness: Witness;
  number: number;
  asked: boolean;
  onAsk: () => void;
};

function Interview({ witness, number, asked, onAsk }: InterviewProps) {
  const typed = useTypewriter(witness.statement);

  return (
    <div className="interview">
      <p className="f-stamp text-xs tracking-[0.25em] opacity-80">Interview room · Witness #{number}</p>
      <h3 className="f-comic mt-2 text-3xl sm:text-4xl">{witness.name}</h3>
      <p className="mt-1 text-sm opacity-80">
        {witness.human ? "Human witness · identity withheld" : "Expert witness · not a person"}
      </p>

      <figure className="mt-6">
        <blockquote className="bubble witness-bubble" onClick={typed.skip}>
          <p aria-hidden="true">
            {typed.shown}
            {typed.done ? null : <span className="type-caret">▍</span>}
          </p>
          <p className="sr-only">{witness.statement}</p>
        </blockquote>
        {witness.attribution ? <figcaption className="mt-7 text-sm">— {witness.attribution}</figcaption> : null}
      </figure>

      {witness.corroboration ? (
        <p className="mt-7 flex flex-wrap items-center gap-3 text-sm">
          <span className="record-pill f-stamp">On the record</span>
          <span>
            Corroborated by{" "}
            <a href={witness.corroboration.href} className="idv-link">
              {witness.corroboration.label}
            </a>
          </span>
        </p>
      ) : null}

      {witness.followUp ? (
        asked ? (
          <div className="follow-up mt-7">
            <p className="bubble bubble-ask">“{witness.followUp.question}”</p>
            <p className="bubble">{witness.followUp.answer}</p>
          </div>
        ) : (
          <button type="button" className="btn-ghost mt-7" onClick={onAsk}>
            Ask: “{witness.followUp.question}”
          </button>
        )
      ) : (
        <p className="mt-7 text-sm opacity-70">The witness has given a statement. No further questions.</p>
      )}
    </div>
  );
}
