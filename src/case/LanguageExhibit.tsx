"use client";

import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import ClosedBanner from "./ClosedBanner";
import { prefersReducedMotion } from "./motion";
import { useCase, type Achievement } from "./progress";
import { TRANSMISSIONS, type Transmission } from "./transmissions";
import type { CaseLanguage } from "./types";
import { Stamp } from "./ui";

// The FM dial, in tenths of a megahertz so every step is a whole number: 880 is 88.0 MHz.
const MIN = 880;
const MAX = 1080;
// Within 0.2 MHz a station comes in clear. Let go of the dial within 0.8 MHz and it settles onto
// the station. From 1.5 MHz away, its words start breaking through the static.
const LOCK = 2;
const SNAP = 8;
const RANGE = 15;
// The needle has to rest on a station this long before it's logged, so sweeping past doesn't count.
const DWELL_MS = 250;
const MARKS = [88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108];
// Mostly specks, the odd heavier crackle.
const STATIC = "·.·:˙'·.,·:˙·.░";
// Spaces and punctuation never flicker, so a station breaking through keeps the shape of its sentences.
const KEEP = " .,!?;:'\"“”‘’()-—–…。、！？।";
const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

type Station = Transmission & {
  name: string;
  level: string;
  proficiency: number;
  description: string;
  /** Short label for the dial and presets, like "EN". */
  code: string;
  /** 1-based, left to right on the dial. */
  preset: number;
};

const POLYGLOT: Achievement = {
  id: "polyglot",
  title: "Polyglot",
  description: "Every station found. Exhibit F is closed.",
};

const FINE_TUNING: Achievement = {
  id: "fine-tuning",
  title: "Fine Tuning",
  description: "You tuned in a station by hand. Who needs a Seek button?",
};

const say = (n: number) => NUMBERS[n] ?? String(n);
const mhz = (value: number) => (value / 10).toFixed(1);
const position = (value: number) => `${((value - MIN) / (MAX - MIN)) * 100}%`;
const signalAt = (distance: number) => Math.max(0, 1 - distance / RANGE);
const pick = (letters: string[]) => letters[Math.floor(Math.random() * letters.length)];

function nearest(stations: Station[], value: number) {
  let station: Station | null = null;
  let distance = Infinity;
  for (const candidate of stations) {
    const off = Math.abs(candidate.frequency - value);
    if (off < distance) {
      station = candidate;
      distance = off;
    }
  }
  return { station, distance };
}

// A station breaking through: each letter comes through with probability `clarity`, otherwise a
// random letter of the same script flickers in its place.
function breakingThrough(station: Station, clarity: number) {
  const letters = Array.from(station.noise);
  return Array.from(station.answer, (char) =>
    KEEP.includes(char) || Math.random() < clarity ? char : pick(letters)
  ).join("");
}

function pureStatic(length: number) {
  const letters = Array.from(STATIC);
  return Array.from({ length }, () => pick(letters)).join("");
}

export default function LanguageExhibit({ languages }: { languages: CaseLanguage[] }) {
  const { records, hydrated, verifyRecord, verifyExhibit, unlock } = useCase();

  // Scripted transmissions that have a matching language in the data, left to right on the dial.
  const stations = useMemo<Station[]>(() => {
    const matched = TRANSMISSIONS.flatMap((transmission) => {
      const language = languages.find((entry) => entry.id === transmission.languageId);
      return language
        ? [
            {
              ...transmission,
              name: language.name,
              level: language.level,
              proficiency: language.proficiency,
              description: language.description,
            },
          ]
        : [];
    });
    return matched
      .sort((a, b) => a.frequency - b.frequency)
      .map((station, i) => ({ ...station, code: station.lang.toUpperCase(), preset: i + 1 }));
  }, [languages]);

  const total = stations.length;
  const isFound = (station: Station) => records.includes(`F:${station.languageId}`);
  const done = stations.filter(isFound).length;
  const fluent = stations.filter((station) => station.proficiency >= 9).length;

  const [frequency, setFrequency] = useState(MIN);
  const [current, setCurrent] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [ticker, setTicker] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [onScreen, setOnScreen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const frequencyRef = useRef(MIN);
  const recordsRef = useRef(records);
  const needle = useRef({ value: MIN });
  const byHand = useRef(false);
  const fromKeyboard = useRef(false);
  const radio = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLInputElement>(null);
  const previous = useRef<number | null>(null);

  useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  const { station: closest, distance } = nearest(stations, frequency);
  const signal = closest ? signalAt(distance) : 0;
  const locked = closest && distance <= LOCK ? closest : null;
  const shown = stations.find((station) => station.languageId === current) ?? null;

  const tune = useCallback((value: number) => {
    const next = Math.round(Math.min(MAX, Math.max(MIN, value)));
    frequencyRef.current = next;
    setFrequency(next);
  }, []);

  // Sweeps the needle to a frequency, the way a seek button or preset would.
  const glide = useCallback(
    (target: number) => {
      const proxy = needle.current;
      gsap.killTweensOf(proxy);
      if (prefersReducedMotion()) {
        tune(target);
        return;
      }
      proxy.value = frequencyRef.current;
      gsap.to(proxy, {
        value: target,
        duration: Math.min(1.1, 0.2 + Math.abs(target - proxy.value) / 180),
        ease: "power2.inOut",
        onUpdate: () => tune(proxy.value),
      });
    },
    [tune]
  );

  useEffect(() => {
    const proxy = needle.current;
    return () => {
      gsap.killTweensOf(proxy);
    };
  }, []);

  // A native "change" fires when a drag ends. Arrow keys fire it too, but snapping those would trap
  // the needle on a station, so only pointer drags settle onto the nearest one.
  useEffect(() => {
    const input = dial.current;
    if (!input) return;
    const settle = () => {
      if (fromKeyboard.current) return;
      const { station, distance: off } = nearest(stations, frequencyRef.current);
      if (station && off > 0 && off <= SNAP) glide(station.frequency);
    };
    input.addEventListener("change", settle);
    return () => input.removeEventListener("change", settle);
  }, [stations, glide]);

  const log = useCallback(
    (station: Station) => {
      const key = `F:${station.languageId}`;
      const isNew = !recordsRef.current.includes(key);
      setCurrent(station.languageId);
      setFresh(isNew ? station.languageId : null);
      if (isNew) verifyRecord(key);
      if (byHand.current) unlock(FINE_TUNING);
      setAnnouncement(`${mhz(station.frequency)} megahertz: ${station.name}, coming in clear.`);
    },
    [verifyRecord, unlock]
  );

  useEffect(() => {
    if (!locked) return;
    const timer = window.setTimeout(() => log(locked), DWELL_MS);
    return () => window.clearTimeout(timer);
  }, [locked, log]);

  // The static only crackles while the radio is on screen and between stations.
  useEffect(() => {
    const el = radio.current;
    if (!el || !("IntersectionObserver" in window)) {
      setOnScreen(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const crackle = onScreen && !locked;
  useEffect(() => {
    if (!crackle || prefersReducedMotion()) return;
    const draw = () => {
      const { station, distance: off } = nearest(stations, frequencyRef.current);
      const clarity = station ? signalAt(off) : 0;
      setTicker(station && clarity > 0 ? breakingThrough(station, clarity * clarity) : pureStatic(160));
    };
    draw();
    const timer = window.setInterval(draw, 90);
    return () => window.clearInterval(timer);
  }, [crackle, stations]);

  useEffect(() => {
    if (!hydrated || total === 0) return;
    const before = previous.current;
    previous.current = done;
    if (done === total) {
      verifyExhibit("F");
      unlock(POLYGLOT);
      // Only celebrate when it was finished just now, not when restoring a finished case.
      if (before !== null && before < total) setCelebrate(true);
    } else {
      setCelebrate(false);
    }
  }, [hydrated, done, total, unlock, verifyExhibit]);

  const seek = (direction: 1 | -1) => {
    if (total === 0) return;
    const from = frequencyRef.current;
    const ahead =
      direction > 0
        ? stations.find((station) => station.frequency > from + LOCK)
        : [...stations].reverse().find((station) => station.frequency < from - LOCK);
    // Past the last station, wrap around like a car radio does.
    const target = ahead ?? (direction > 0 ? stations[0] : stations[total - 1]);
    byHand.current = false;
    glide(target.frequency);
  };

  const recall = (station: Station) => {
    if (!isFound(station)) return;
    byHand.current = false;
    glide(station.frequency);
  };

  const status = locked ? `Locked: ${locked.name}` : signal > 0 ? "Something's coming through…" : "Static";
  const eye = locked ? 1 : signal;
  const eyeStyle = { "--gap": `${Math.round(4 + (1 - eye) * 86)}deg` } as CSSProperties;
  const tickerText = locked ? locked.answer : ticker || "· · ·  static  · · ·";
  const tickerLang = locked ? locked.lang : closest && signal > 0 ? closest.lang : undefined;
  const learning = total - fluent;
  const headline =
    learning > 0 ? `Fluent in ${say(fluent)}. Working on ${say(learning)}.` : `Fluent in all ${say(total)}.`;

  return (
    <section id="exhibit-f" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-28 pt-6" aria-labelledby="exhibit-f-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="caption f-comic">Exhibit F</p>
          <h2 id="exhibit-f-title" className="f-comic mt-4 text-4xl sm:text-6xl">
            Language test
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed opacity-90">
            The subject claims {say(total)} languages. We put that to the test with one interview: {say(total)}{" "}
            questions, each answered in a different language and broadcast on its own frequency. Tune in and log every
            station.
          </p>
          <p className="f-stamp mt-3 text-sm tracking-[0.2em] text-[color:var(--marker)]" aria-live="polite">
            {done} of {total} stations logged
          </p>
        </div>
        <p className="note f-marker max-w-xs">In a hurry? Press Seek.</p>
      </div>

      <div className="radio-grid mt-12">
        <div ref={radio} className="radio">
          <div className="radio-head">
            <span className="magic-eye" style={eyeStyle} aria-hidden="true" />
            <div className="radio-readout">
              <p className="radio-freq f-stamp">
                {mhz(frequency)} <span>MHz</span>
              </p>
              <p className="radio-status">{status}</p>
            </div>
            <span className="radio-grille" aria-hidden="true" />
          </div>

          <div className="dial">
            <div className="dial-scale" aria-hidden="true">
              <span className="dial-ticks" />
              {MARKS.map((mark) => (
                <span
                  key={mark}
                  className={`dial-mark${mark % 4 === 0 ? "" : " dial-mark-minor"}`}
                  style={{ left: position(mark * 10) }}
                >
                  {mark}
                </span>
              ))}
              {stations.map((station) => (
                <span
                  key={station.languageId}
                  className={`dial-station${isFound(station) ? " is-found" : ""}`}
                  style={{ left: position(station.frequency) }}
                >
                  {isFound(station) ? station.code : null}
                </span>
              ))}
              <span className="dial-needle" style={{ left: position(frequency) }} />
            </div>
            <input
              ref={dial}
              type="range"
              className="dial-input"
              min={MIN}
              max={MAX}
              step={1}
              value={frequency}
              aria-label="Tuning dial"
              aria-valuetext={`${mhz(frequency)} megahertz, ${
                locked ? `${locked.name} station` : signal > 0 ? "faint signal" : "static"
              }`}
              onChange={(event) => {
                gsap.killTweensOf(needle.current);
                byHand.current = true;
                tune(Number(event.target.value));
              }}
              onPointerDown={() => {
                fromKeyboard.current = false;
              }}
              onKeyDown={() => {
                fromKeyboard.current = true;
              }}
            />
          </div>

          <p className="radio-ticker" lang={tickerLang} aria-hidden="true">
            <span>{tickerText}</span>
          </p>

          <div className="radio-controls">
            <button
              type="button"
              className="radio-key radio-seek radio-seek-down f-comic"
              onClick={() => seek(-1)}
              aria-label="Seek down"
            >
              ◀ Seek
            </button>
            <div className="radio-presets" role="group" aria-label="Station presets">
              {stations.map((station) => {
                const found = isFound(station);
                return (
                  <button
                    key={station.languageId}
                    type="button"
                    className={`radio-key${locked === station ? " is-on" : ""}`}
                    aria-disabled={!found}
                    aria-label={
                      found
                        ? `Preset ${station.preset}: ${station.name}, ${mhz(station.frequency)} megahertz`
                        : `Preset ${station.preset}: not found yet`
                    }
                    onClick={() => recall(station)}
                  >
                    <span className="f-stamp">{found ? station.code : station.preset}</span>
                    <small>{found ? mhz(station.frequency) : "—"}</small>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="radio-key radio-seek radio-seek-up f-comic"
              onClick={() => seek(1)}
              aria-label="Seek up"
            >
              Seek ▶
            </button>
          </div>
        </div>

        <div className="intercept-slot">
          {shown ? (
            <Intercept key={shown.languageId} station={shown} fresh={fresh === shown.languageId} />
          ) : (
            <div className="intercept intercept-empty paper">
              <p className="f-comic text-3xl">
                {done === 0
                  ? "Nothing intercepted yet."
                  : done < total
                    ? "The line's gone quiet."
                    : `All ${say(total)} stations logged.`}
              </p>
              <p className="mt-2 text-sm">
                {done === 0
                  ? "Turn the dial until the green eye closes, or press Seek."
                  : done < total
                    ? "Tune back in with a preset, or press Seek to find the rest."
                    : "Pick a preset to hear one again."}
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {total > 0 && done === total ? <ClosedBanner exhibit="F" headline={headline} animate={celebrate} /> : null}
    </section>
  );
}

// The transcript of whichever station came in clear last.
function Intercept({ station, fresh }: { station: Station; fresh: boolean }) {
  const titleId = `intercept-${station.languageId}`;

  return (
    <article className="intercept paper" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <p className="f-stamp text-xs tracking-[0.25em] opacity-70">
            Intercept F-{station.preset} · {mhz(station.frequency)} MHz
          </p>
          <h3 id={titleId} className="f-comic mt-1 text-4xl">
            {station.name}
          </h3>
        </div>
        <Stamp
          label={station.level}
          tone={station.proficiency >= 9 ? "green" : "blue"}
          animate={fresh}
          className="intercept-stamp"
        />
      </div>

      <div className="fluency mt-4">
        <span className="fluency-bar" aria-hidden="true">
          <span style={{ width: `${station.proficiency * 10}%` }} />
        </span>
        <span className="text-sm font-bold">Fluency {station.proficiency} / 10</span>
      </div>
      <p className="mt-2 text-sm opacity-80">On file: {station.description}</p>

      <dl className="transcript mt-6">
        <div>
          <dt>Q.</dt>
          <dd>{station.question}</dd>
        </div>
        <div>
          <dt>A.</dt>
          <dd lang={station.lang} className="transcript-answer">
            {station.answer}
          </dd>
        </div>
      </dl>

      <p className="translation mt-5">
        <span className="f-stamp">Translation</span> {station.translation ?? "Not needed."}
      </p>

      <p className="note f-marker intercept-note mt-7">{station.note}</p>
    </article>
  );
}
