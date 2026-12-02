"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ACHIEVEMENTS, CASE_CLOSED, JUMPED_TO_CONCLUSIONS, OPEN_LINE } from "./achievements";
import { RESUME_FILENAME, RESUME_HREF } from "./links";
import { EXHIBITS, useCase, type ExhibitId } from "./progress";
import type { CaseContact } from "./types";
import { Stamp } from "./ui";

// Everything the verdict rests on: every exhibit but this one.
const EARLIER = EXHIBITS.filter((exhibit) => exhibit.id !== "G");
const TOPICS = ["A role on my team", "A freelance project", "Just saying hello"];

type SendState = "idle" | "sending" | "sent" | "failed";

// ["C", "E"] -> "C and E"; ["C", "D", "E"] -> "C, D and E"
function joinIds(ids: string[]) {
  return ids.length < 2 ? ids.join("") : `${ids.slice(0, -1).join(", ")} and ${ids[ids.length - 1]}`;
}

export default function FinalInterview({ contact }: { contact: CaseContact }) {
  const { exhibits, hydrated, verifyExhibit, unlock } = useCase();
  const verified = (id: ExhibitId) => exhibits.includes(id);
  const open = EARLIER.filter((exhibit) => !verified(exhibit.id));
  const delivered = verified("G");
  const allClosed = EXHIBITS.every((exhibit) => verified(exhibit.id));
  const [celebrate, setCelebrate] = useState(false);

  // Case Closed goes to whoever verifies all seven, in whatever order they got there.
  useEffect(() => {
    if (hydrated && allClosed) unlock(CASE_CLOSED);
  }, [hydrated, allClosed, unlock]);

  const deliver = () => {
    if (open.length > 0) unlock(JUMPED_TO_CONCLUSIONS);
    verifyExhibit("G");
    setCelebrate(true);
  };

  const reachOut = () => unlock(OPEN_LINE);
  const openList = `Exhibit${open.length > 1 ? "s" : ""} ${joinIds(open.map((exhibit) => exhibit.id))}`;

  return (
    <section id="exhibit-g" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-28 pt-6" aria-labelledby="exhibit-g-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="caption f-comic">Exhibit G</p>
          <h2 id="exhibit-g-title" className="f-comic mt-4 text-4xl sm:text-6xl">
            Final interview
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed opacity-90">
            The evidence is in. Stamp your verdict, then bring the subject in for the interview that actually matters:
            yours.
          </p>
          <p className="f-stamp mt-3 text-sm tracking-[0.2em] text-[color:var(--marker)]" aria-live="polite">
            Verdict: {delivered ? "verified" : "pending"}
          </p>
        </div>
        <p className="note f-marker max-w-xs">Just here for the contact details? Skip the verdict. The desk is always open.</p>
      </div>

      <div className="final-grid mt-12">
        <article className="final-verdict verdict paper" aria-labelledby="verdict-title">
          <p className="f-stamp text-xs tracking-[0.25em] opacity-70">Investigator&apos;s report</p>
          <h3 id="verdict-title" className="f-comic mt-1 text-4xl">
            The verdict
          </h3>
          <ul className="verdict-list mt-5">
            {EARLIER.map((exhibit) => {
              const done = verified(exhibit.id);
              return (
                <li key={exhibit.id} className={done ? "is-done" : ""}>
                  <span className="verdict-check" aria-hidden="true">
                    {done ? "✓" : ""}
                  </span>
                  <span>
                    Exhibit {exhibit.id} · {exhibit.title}
                    {done ? (
                      <span className="sr-only">: verified</span>
                    ) : exhibit.target ? (
                      <>
                        {" "}
                        <a href={exhibit.target} className="verdict-open">
                          still open
                        </a>
                      </>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>

          {delivered ? (
            <div className="verdict-seal">
              <Stamp label="Identity verified" tone="green" animate={celebrate} className="verdict-stamp" />
              {celebrate ? (
                <span className="sfx verdict-sfx" aria-hidden="true">
                  Ka-chunk!
                </span>
              ) : null}
              <p className="mt-7 font-bold">{open.length === 0 ? "Case closed." : "Case closed early."}</p>
              <p className="mt-1 text-sm">
                {open.length === 0
                  ? "Every claim checked out, so the only interview left is yours."
                  : `${openList} never got a look, but ${open.length > 1 ? "they're" : "it's"} still open if you're curious.`}
              </p>
            </div>
          ) : (
            <div className="mt-6">
              <p className="text-sm leading-relaxed">
                {open.length === 0
                  ? "Every exhibit checks out. Time to make it official."
                  : `${openList} ${open.length > 1 ? "are" : "is"} still open. Stamp it now, or check ${
                      open.length > 1 ? "them" : "it"
                    } first.`}
              </p>
              <button type="button" className="btn-comic mt-5" onClick={deliver}>
                Stamp it: verified
              </button>
            </div>
          )}
        </article>

        <div className="final-contact">
          <ContactSheet contact={contact} onReachOut={reachOut} />
          <RequestForm email={contact.email} onSent={reachOut} />
        </div>

        <Commendations />
      </div>
    </section>
  );
}

function ContactSheet({ contact, onReachOut }: { contact: CaseContact; onReachOut: () => void }) {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopy("copied");
      onReachOut();
    } catch {
      setCopy("failed");
    }
    timer.current = window.setTimeout(() => setCopy("idle"), 2500);
  };

  return (
    <section className="contact-card paper" aria-labelledby="contact-title">
      <p className="f-stamp text-xs tracking-[0.25em] opacity-70">Contact sheet</p>
      <h3 id="contact-title" className="f-comic mt-1 text-4xl">
        Book the interview
      </h3>
      <ul className="channels mt-4">
        <li className="channel">
          <span className="channel-label f-stamp">Email</span>
          <span className="channel-value channel-email">{contact.email}</span>
          <span className="channel-actions">
            <button type="button" className="channel-btn" onClick={copyEmail} aria-label="Copy email address">
              {copy === "copied" ? "Copied" : "Copy"}
            </button>
            <a
              className="channel-btn"
              href={`mailto:${contact.email}?subject=${encodeURIComponent("Final interview")}`}
              onClick={onReachOut}
              aria-label="Write an email"
            >
              Write
            </a>
          </span>
        </li>
        {contact.links.map((link) => (
          <li key={link.id} className="channel">
            <span className="channel-label f-stamp">{link.label}</span>
            <span className="channel-value">{link.handle}</span>
            <span className="channel-actions">
              <a
                className="channel-btn"
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={link.id === "linkedin" ? onReachOut : undefined}
                aria-label={`Open ${link.label} (new tab)`}
              >
                Open
              </a>
            </span>
          </li>
        ))}
        <li className="channel">
          <span className="channel-label f-stamp">WhatsApp</span>
          <span className="channel-value">{contact.phone}</span>
          <span className="channel-actions">
            <a
              className="channel-btn"
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onReachOut}
              aria-label="Message on WhatsApp (new tab)"
            >
              Message
            </a>
          </span>
        </li>
        <li className="channel">
          <span className="channel-label f-stamp">Resume</span>
          <span className="channel-value">PDF</span>
          <span className="channel-actions">
            <a className="channel-btn" href={RESUME_HREF} download={RESUME_FILENAME} aria-label="Download the resume (PDF)">
              Download
            </a>
          </span>
        </li>
      </ul>
      <p className="sr-only" aria-live="polite">
        {copy === "copied" ? "Email address copied." : copy === "failed" ? "Couldn't copy. Select the address instead." : ""}
      </p>
      {copy === "failed" ? (
        <p className="mt-3 text-sm" aria-hidden="true">
          Couldn&apos;t copy. Select the address instead.
        </p>
      ) : null}
    </section>
  );
}

// Sends through the same EmailJS templates as the classic contact form: one email to the subject,
// and a copy to the sender.
function RequestForm({ email, onSent }: { email: string; onSent: () => void }) {
  const [state, setState] = useState<SendState>("idle");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? "").trim();

    // People never see this field. Bots fill it in, and get a polite "sent" without anything being sent.
    if (field("website")) {
      form.reset();
      setState("sent");
      return;
    }

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const copyTemplateId = process.env.NEXT_PUBLIC_EMAILJS_CONFIRMATION_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
    if (!serviceId || !templateId || !publicKey) {
      setState("failed");
      return;
    }

    const company = field("company");
    const params = {
      sender_name: field("name"),
      sender_email: field("email"),
      subject: `${field("topic") || TOPICS[0]}${company ? ` · ${company}` : ""} (case file)`,
      message: field("message"),
    };

    setState("sending");
    try {
      // Loaded on demand, so the email library never weighs down the page.
      const { sendEmail } = await import("@/lib/email/sendEmail");
      const result = await sendEmail(params, serviceId, templateId, publicKey);
      if (!result.success) throw new Error("The request didn't go through.");
      // The sender's copy is a courtesy: the request already went through even if this one fails.
      if (copyTemplateId) await sendEmail(params, serviceId, copyTemplateId, publicKey);
      form.reset();
      setState("sent");
      onSent();
    } catch {
      setState("failed");
    }
  };

  return (
    <form className="request paper" onSubmit={submit} aria-labelledby="request-title">
      <p className="f-stamp text-xs tracking-[0.25em] opacity-70">Form G-7 · Interview request</p>
      <h3 id="request-title" className="f-comic mt-1 text-3xl">
        Or send a request
      </h3>

      {state === "sent" ? (
        <div className="request-done" role="status">
          <Stamp label="Received" tone="green" animate className="request-stamp" />
          <p className="mt-7 font-bold">Request filed.</p>
          <p className="mt-1 text-sm">The subject will reply within 24 hours. A copy is on its way to your inbox.</p>
          <button type="button" className="link-quiet mt-4 text-sm" onClick={() => setState("idle")}>
            File another
          </button>
        </div>
      ) : (
        <>
          <div className="request-grid mt-5">
            <label className="request-field">
              <span>Your name</span>
              <input name="name" required autoComplete="name" maxLength={80} />
            </label>
            <label className="request-field">
              <span>Your email</span>
              <input type="email" name="email" required autoComplete="email" maxLength={120} />
            </label>
            <label className="request-field request-wide">
              <span>
                Company <em>(optional)</em>
              </span>
              <input name="company" autoComplete="organization" maxLength={80} />
            </label>
            <fieldset className="request-field request-wide">
              <legend>Regarding</legend>
              <div className="request-topics">
                {TOPICS.map((topic, i) => (
                  <label key={topic} className="request-topic">
                    <input type="radio" name="topic" value={topic} defaultChecked={i === 0} />
                    <span>{topic}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="request-field request-wide">
              <span>Message</span>
              <textarea name="message" required rows={5} maxLength={2000} />
            </label>
            <label className="request-trap" aria-hidden="true">
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          {state === "failed" ? (
            <p className="request-error mt-5" role="alert">
              The line&apos;s down. Email the subject directly at{" "}
              <a href={`mailto:${email}`} className="underline">
                {email}
              </a>
              .
            </p>
          ) : null}

          <button type="submit" className="btn-comic mt-6" disabled={state === "sending"}>
            {state === "sending" ? "Filing…" : "File the request"}
          </button>
        </>
      )}
    </form>
  );
}

// Every achievement in the case. Hidden ones stay classified, with a hint about where to look.
function Commendations() {
  const { achievements } = useCase();
  const earned = ACHIEVEMENTS.filter((achievement) => achievements.includes(achievement.id)).length;
  const classified = ACHIEVEMENTS.filter((achievement) => achievement.hidden && !achievements.includes(achievement.id))
    .length;

  return (
    <section className="final-medals commendations" aria-labelledby="commendations-title">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <h3 id="commendations-title" className="f-comic text-3xl">
          Commendations
        </h3>
        <p className="text-sm opacity-80">
          {earned} of {ACHIEVEMENTS.length} earned{classified > 0 ? ` · ${classified} classified` : ""}
        </p>
      </div>
      <ul className="medals mt-5">
        {ACHIEVEMENTS.map((achievement) => {
          const has = achievements.includes(achievement.id);
          const secret = achievement.hidden && !has;
          return (
            <li key={achievement.id} className={`medal${has ? " is-earned" : ""}${secret ? " is-secret" : ""}`}>
              <span className="medal-badge f-stamp" aria-hidden="true">
                {secret ? "?" : achievement.exhibit}
              </span>
              <span className="min-w-0">
                <span className="medal-title">
                  {secret ? "Classified" : achievement.title}
                  <span className="sr-only">{has ? " (earned)" : " (not earned yet)"}</span>
                </span>
                <span className="medal-desc">
                  {secret ? `Hidden somewhere in Exhibit ${achievement.exhibit}.` : achievement.description}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
