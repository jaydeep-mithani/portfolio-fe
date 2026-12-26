"use client";

import { getImageProps } from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { KEY_EVIDENCE, type KeyScreen } from "./keyEvidence";
import type { CaseProject } from "./types";
import { Field, Stamp } from "./ui";

const { screens, pitch, intake } = KEY_EVIDENCE;

// How far a finger has to move sideways across the display before it counts as a swipe, in pixels.
const SWIPE = 40;

type SeizedDeviceProps = {
  project: CaseProject;
  /** Its number in the exhibit, such as "C-1". */
  number: string;
  inspected: boolean;
  /** Opens the report, at the picture of the screen that's showing. */
  onInspect: (screen: number) => void;
  onVisit: () => void;
};

// The key evidence: a handheld with the app still running on it, next to its intake form.
export default function SeizedDevice({ project, number, inspected, onInspect, onVisit }: SeizedDeviceProps) {
  const [at, setAt] = useState(0);
  const screen = screens[at];
  const touch = useRef({ x: 0, y: 0, swiped: false });

  const flip = (step: number) => setAt((current) => (current + step + screens.length) % screens.length);

  const onArrow = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") flip(-1);
    if (event.key === "ArrowRight") flip(1);
  };

  const onPress = (event: PointerEvent) => {
    touch.current = { x: event.clientX, y: event.clientY, swiped: false };
  };

  const onRelease = (event: PointerEvent) => {
    const x = event.clientX - touch.current.x;
    const y = event.clientY - touch.current.y;
    if (Math.abs(x) < SWIPE || Math.abs(x) < Math.abs(y)) return;
    touch.current.swiped = true;
    flip(x < 0 ? 1 : -1);
  };

  return (
    <div className={`seized${inspected ? " is-inspected" : ""}`}>
      <div className="device" role="group" aria-label={`A handheld with ${project.title} running on it`}>
        <span className="device-label paper" aria-hidden="true">
          <span className="f-stamp">{number}</span>
          <span className="barcode" />
        </span>
        <span className="device-power" aria-hidden="true" />

        <div className="device-left">
          <div className="dpad" onKeyDown={onArrow}>
            <span className="dpad-cross" aria-hidden="true" />
            <button type="button" className="dpad-left" onClick={() => flip(-1)} aria-label="Previous screen" />
            <button type="button" className="dpad-right" onClick={() => flip(1)} aria-label="Next screen" />
          </div>
          <span className="device-hint f-stamp" aria-hidden="true">
            Flip
          </span>
        </div>

        <div className="device-screen">
          {screens.map((item, i) => {
            // The screens on either side load early, so flipping doesn't wait for a picture.
            const steps = Math.abs(i - at);
            if (Math.min(steps, screens.length - steps) > 1) return null;
            return (
              <div key={item.id} className={`device-picture${i === at ? " is-on" : ""}`}>
                <ScreenPicture screen={item} />
              </div>
            );
          })}
          <span className="device-glass" aria-hidden="true" />
          {/* Tapping the display opens the report, like tapping a bag. It isn't a button, because the A button
              already does this for the keyboard and for screen readers. */}
          <div
            className="device-tap"
            aria-hidden="true"
            onPointerDown={onPress}
            onPointerUp={onRelease}
            onClick={() => (touch.current.swiped ? undefined : onInspect(at))}
          />
          <p className="device-channel f-stamp" aria-live="polite">
            {at + 1}/{screens.length} {screen.label} <span className="device-line">{screen.hint}</span>
          </p>
        </div>

        <div className="device-right">
          <div className="device-buttons">
            {project.url ? (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="round"
                onClick={onVisit}
                aria-label="B: open the app"
              >
                B
              </a>
            ) : null}
            <button
              type="button"
              className="round round-a"
              onClick={() => onInspect(at)}
              aria-label="A: inspect the evidence"
            >
              A
            </button>
          </div>
          <span className="device-hint f-stamp" aria-hidden="true">
            A: Inspect
          </span>
          {project.url ? (
            <span className="device-hint f-stamp" aria-hidden="true">
              B: Open app
            </span>
          ) : null}
        </div>
      </div>

      <div className="intake paper">
        <p className="tag-no f-stamp">Evidence {number} · Key evidence</p>
        <h3 className="f-comic intake-title">{project.title}</h3>
        <p className="mt-3 leading-relaxed">{pitch}</p>
        <dl className="fields mt-4">
          {intake.map((field) => (
            <Field key={field.label} {...field} />
          ))}
        </dl>
        <div className="intake-actions">
          <button type="button" className="btn-comic btn-small" onClick={() => onInspect(at)}>
            Inspect the evidence
          </button>
          {project.url ? (
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-ghost" onClick={onVisit}>
              Visit the scene ↗
            </a>
          ) : null}
        </div>
        <div className="intake-foot">
          {inspected ? (
            <>
              <span className="sr-only">Inspected</span>
              <Stamp label="Inspected" tone="green" className="intake-stamp" />
            </>
          ) : (
            <span className="tag-status">Not inspected yet</span>
          )}
          <Stamp label="Still live" tone="blue" className="intake-stamp" />
        </div>
      </div>
    </div>
  );
}

// Phones get the app's phone screens on a tall display, and wider pages its desktop screens on a wide
// one. The line on the display already says what's there, so the picture itself has no description.
function ScreenPicture({ screen }: { screen: KeyScreen }) {
  const wide = getImageProps({ src: screen.wide, alt: "", fill: true, sizes: "(min-width: 1024px) 480px, 76vw" }).props;
  const tall = getImageProps({ src: screen.tall, alt: "", fill: true, sizes: "80vw" }).props;
  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={wide.srcSet} sizes={wide.sizes} />
      <img {...tall} alt="" />
    </picture>
  );
}
