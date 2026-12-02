"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { prefersReducedMotion } from "./motion";
import type { CaseIdentity } from "./types";
import { Stamp } from "./ui";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "Jul 2022" -> "2207", the way ID cards encode dates.
const yymm = (monthYear: string) => {
  const [month, year] = monthYear.split(" ");
  const index = MONTHS.indexOf(month);
  return index >= 0 && year ? `${year.slice(-2)}${String(index + 1).padStart(2, "0")}` : "0000";
};

// Machine-readable zones only use A-Z, 0-9 and "<" as the filler.
const mrz = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, "<");

type IdCardProps = {
  identity: CaseIdentity;
  authentic: boolean;
  authenticNow: boolean;
  verified: boolean;
  verifiedNow: boolean;
  onDecode: () => void;
};

export default function IdCard({ identity, authentic, authenticNow, verified, verifiedNow, onDecode }: IdCardProps) {
  const card = useRef<HTMLDivElement>(null);
  const [decoded, setDecoded] = useState(false);
  const since = yymm(identity.since);
  const name = `${mrz(identity.lastName)}<<${mrz(identity.firstName)}`;
  const lineOne = `IDDEV<${name}`.padEnd(40, "<");
  const lineTwo = "FULLSTACK<REACT<NEXT<NODE<TS".padEnd(36, "<") + since;

  // Tilts the card toward the mouse, like holding an ID up to the light; the hologram shifts with it.
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    const el = card.current;
    if (!el || event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    el.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty("--holo", `${Math.round(x * 240)}deg`);
  };

  const resetTilt = () => {
    card.current?.style.setProperty("--rx", "0deg");
    card.current?.style.setProperty("--ry", "0deg");
  };

  const toggleDecode = () => {
    setDecoded((open) => !open);
    onDecode();
  };

  return (
    <div className="id-card-wrap">
      <div ref={card} className="id-card" onPointerMove={tilt} onPointerLeave={resetTilt}>
        <div className="id-band">
          <span className="f-stamp">Identity card · Developer class</span>
          <span className="id-no">No. JM-{since}-FS</span>
        </div>

        <div className="id-body">
          <div className="id-photo">
            {identity.photo ? (
              <Image
                src={identity.photo}
                alt={`${identity.firstName} ${identity.lastName}`}
                fill
                sizes="7rem"
                className="id-photo-img"
              />
            ) : (
              <span className="id-silhouette" aria-hidden="true" />
            )}
            <span className="id-halftone" aria-hidden="true" />
            {identity.photo ? null : <span className="id-withheld f-stamp">Withheld</span>}
          </div>
          <dl className="id-fields">
            <IdField label="Surname" value={identity.lastName} />
            <IdField label="Given name" value={identity.firstName} />
            <IdField label="Occupation" value={identity.role} />
            <IdField label="Based in" value={identity.location} />
            <IdField label="In production since" value={identity.since} />
            <IdField label="Languages" value={`${identity.languages.length} spoken · see Exhibit F`} />
          </dl>
        </div>

        <div className="id-sign">
          <span className="id-signature f-marker">
            {identity.firstName} {identity.lastName}
          </span>
          <span className="id-sign-label">Holder&apos;s signature</span>
        </div>

        <span className="id-holo" aria-hidden="true" />

        <button type="button" className="mrz" onClick={toggleDecode} aria-expanded={decoded} aria-controls="mrz-decode">
          <span className="sr-only">
            Machine-readable zone. Select to {decoded ? "hide" : "show"} what it means.
          </span>
          <span aria-hidden="true">
            {lineOne}
            {"\n"}
            {lineTwo}
          </span>
        </button>

        {authentic ? <Stamp label="Authentic" tone="blue" animate={authenticNow} className="id-stamp-authentic" /> : null}
        {verified ? (
          <Stamp label="Identity verified" tone="green" animate={verifiedNow} className="id-stamp-verified" />
        ) : null}
      </div>

      {decoded ? (
        <dl id="mrz-decode" className="mrz-decode paper">
          <div>
            <dt>IDDEV</dt>
            <dd>Developer identity document</dd>
          </div>
          <div>
            <dt>{name}</dt>
            <dd>Surname, then given name</dd>
          </div>
          <div>
            <dt>FULLSTACK&lt;REACT&lt;NEXT&lt;NODE&lt;TS</dt>
            <dd>Specialties</dd>
          </div>
          <div>
            <dt>{since}</dt>
            <dd>In production since {identity.since}</dd>
          </div>
          <div>
            <dt>&lt;&lt;&lt;</dt>
            <dd>Filler. Even IDs need padding.</dd>
          </div>
        </dl>
      ) : (
        <p className="mrz-hint f-marker">That gibberish at the bottom of the card… means something.</p>
      )}
    </div>
  );
}

function IdField({ label, value }: { label: string; value: string }) {
  return (
    <div className="id-field">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
