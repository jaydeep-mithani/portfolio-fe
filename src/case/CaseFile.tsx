"use client";

import Link from "next/link";
import AchievementToast from "./AchievementToast";
import Cover from "./Cover";
import EmploymentRecords from "./EmploymentRecords";
import EvidenceExhibit from "./EvidenceExhibit";
import dynamic from "next/dynamic";
import ExhibitBoard from "./ExhibitBoard";
import Hud from "./Hud";
import IdentityExhibit from "./IdentityExhibit";
import { CLASSIC_HREF } from "./links";
import { useKeepPlace } from "./place";
import { CaseProvider, useCase } from "./progress";
import type { CaseContact, CaseIdentity, CaseJob, CaseLanguage, CaseProject } from "./types";

// The later exhibits carry the heaviest code (icon sets, the radio and its transcripts, the
// contact form), so they load in their own chunks instead of delaying the cover. The sections are
// still rendered in the page's HTML.
const ForensicsExhibit = dynamic(() => import("./ForensicsExhibit"));
const WitnessExhibit = dynamic(() => import("./WitnessExhibit"));
const LanguageExhibit = dynamic(() => import("./LanguageExhibit"));
const FinalInterview = dynamic(() => import("./FinalInterview"));

type CaseFileProps = {
  identity: CaseIdentity;
  jobs: CaseJob[];
  projects: CaseProject[];
  languages: CaseLanguage[];
  contact: CaseContact;
  year: number;
};

// "Verify Me": the portfolio as an identity-verification case the visitor has to close.
export default function CaseFile({ identity, jobs, projects, languages, contact, year }: CaseFileProps) {
  useKeepPlace();

  return (
    <CaseProvider>
      <InkFilter />
      <Hud />
      <main>
        <Cover location={identity.location} />
        <ExhibitBoard />
        <IdentityExhibit identity={identity} />
        <EmploymentRecords jobs={jobs} />
        <EvidenceExhibit projects={projects} />
        <ForensicsExhibit jobs={jobs} projects={projects} />
        <WitnessExhibit jobs={jobs} />
        <LanguageExhibit languages={languages} />
        <FinalInterview contact={contact} />
      </main>
      <CaseFooter year={year} />
      <AchievementToast />
    </CaseProvider>
  );
}

function CaseFooter({ year }: { year: number }) {
  const { reset } = useCase();

  return (
    <footer className="case-footer">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-10 text-sm">
        <p>Case file assembled by the subject. © {year} Jaydeep Mithani.</p>
        <div className="flex items-center gap-5">
          <Link href={CLASSIC_HREF} className="link-quiet">
            Classic portfolio
          </Link>
          <button
            type="button"
            className="link-quiet"
            onClick={() => {
              reset();
              window.scrollTo({ top: 0 });
            }}
          >
            Reset investigation
          </button>
        </div>
      </div>
    </footer>
  );
}

// Roughens stamp edges and knocks out specks of "ink", so stamps look pressed rather than printed.
function InkFilter() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <filter id="ink-rough" x="-10%" y="-20%" width="120%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="edge" />
        <feDisplacementMap in="SourceGraphic" in2="edge" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough" />
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed="3" result="speckle" />
        <feColorMatrix in="speckle" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.1" result="mask" />
        <feComposite in="rough" in2="mask" operator="in" />
      </filter>
    </svg>
  );
}
