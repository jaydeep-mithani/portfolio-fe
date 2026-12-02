"use client";

import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CLASSIC_HREF } from "./links";
import { prefersReducedMotion } from "./motion";
import { useCase } from "./progress";
import { Field } from "./ui";

const BRIEFING =
  "A candidate claims 4+ years building fast, scalable web apps with React, Next.js, Node.js and TypeScript, including one page made 230x faster. Your assignment: verify every claim before anyone makes an offer.";

export default function Cover({ location }: { location: string }) {
  // Once the visitor stamps the verdict in Exhibit G, the cover stamp changes to match.
  const { exhibits } = useCase();
  const verified = exhibits.includes("G");
  const root = useRef<HTMLElement>(null);
  const briefing = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = root.current;
    const text = briefing.current;
    if (!section || !text) return;

    const ctx = gsap.context(() => {
      // Restore the full text first (a previous run may have left it half-typed), then lock its height.
      text.textContent = BRIEFING;

      if (prefersReducedMotion()) {
        gsap.set("[data-reveal]", { opacity: 1 });
        gsap.set("[data-reveal='stamp']", { opacity: 0.9 });
        gsap.set(text, { visibility: "visible" });
        return;
      }

      gsap.set(text, { minHeight: text.offsetHeight });
      text.textContent = "";
      const typed = { chars: 0 };

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo("[data-reveal='caption']", { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.18 })
        .fromTo(
          "[data-reveal='folder']",
          { opacity: 0, y: 60, rotate: -3 },
          { opacity: 1, y: 0, rotate: -0.6, duration: 0.8 },
          "-=0.2"
        )
        .fromTo("[data-reveal='actions']", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 }, "-=0.2")
        .set(text, { visibility: "visible" }, "-=0.3")
        .to(typed, {
          chars: BRIEFING.length,
          duration: BRIEFING.length * 0.018,
          ease: "none",
          onUpdate: () => {
            text.textContent = BRIEFING.slice(0, Math.round(typed.chars));
          },
        })
        // immediateRender: false keeps the oversized "from" stamp off the page until its moment comes.
        .fromTo(
          "[data-reveal='stamp']",
          { opacity: 0, scale: 2.6, rotate: -32 },
          { opacity: 0.9, scale: 1, rotate: -12, duration: 0.3, ease: "back.out(2)", immediateRender: false }
        )
        .fromTo(
          "[data-reveal='folder']",
          { x: -10 },
          { x: 0, duration: 0.6, ease: "elastic.out(1, 0.3)", immediateRender: false },
          "<0.22"
        )
        .fromTo(
          ".cover-sfx",
          { opacity: 0, scale: 0.3 },
          { opacity: 1, scale: 1.1, duration: 0.16, immediateRender: false },
          "<"
        )
        .to(".cover-sfx", { opacity: 0, duration: 0.4, delay: 0.35 });

      // Any click or tap jumps straight to the end of the intro.
      const skip = () => {
        tl.progress(1);
        text.textContent = BRIEFING;
      };
      section.addEventListener("pointerdown", skip, { once: true });
      return () => section.removeEventListener("pointerdown", skip);
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      className="flex min-h-[calc(100svh-3rem)] flex-col items-center justify-center px-4 pb-16 pt-10"
      aria-labelledby="cover-title"
    >
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex flex-col items-start gap-2">
          <p className="caption f-comic" data-reveal="caption">
            Pune, India. Present day.
          </p>
          <p className="caption caption-tilt f-comic" data-reveal="caption">
            One candidate. A lot of claims.
          </p>
        </div>

        <div className="folder" data-reveal="folder">
          <span className="folder-tab f-stamp">Confidential</span>
          <div className="folder-sheet paper">
            <p className="f-stamp text-xs tracking-[0.3em] opacity-70">Case no. IDV-2026-JM</p>
            <h1 id="cover-title" className="f-comic mt-2 text-5xl leading-[0.95] sm:text-7xl">
              Case file:
              <br />
              Jaydeep Mithani
            </h1>
            <dl className="fields mt-6">
              <Field label="Claims to be" value="Full Stack Software Engineer" />
              <Field label="Experience" value="4+ years (unconfirmed)" />
              <Field label="Stack" value="React, Next.js, Node.js, TypeScript" />
              <Field label="Last seen" value={location} />
            </dl>
            <p ref={briefing} className="briefing mt-6" data-typed>
              {BRIEFING}
            </p>
            <span
              className={`stamp ${verified ? "stamp-green" : "stamp-red"} cover-stamp`}
              data-reveal="stamp"
              aria-hidden="true"
            >
              {verified ? "Verified" : "Unverified"}
            </span>
            <span className="sfx cover-sfx" aria-hidden="true">
              Ka-chunk!
            </span>
            <p className="sr-only">Status: {verified ? "verified" : "unverified"}.</p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3" data-reveal="actions">
          <a href="#case-board" className="btn-comic">
            Open the case file
          </a>
          <Link href={CLASSIC_HREF} className="link-quiet">
            Skip to the facts →
          </Link>
        </div>
        <p className="mt-4 text-xs opacity-60" data-reveal="actions">
          Your progress is saved on this device.
        </p>
      </div>
    </section>
  );
}
