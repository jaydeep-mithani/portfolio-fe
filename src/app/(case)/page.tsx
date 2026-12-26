import { existsSync } from "node:fs";
import { join } from "node:path";
import CaseFile from "@/case/CaseFile";
import type { CaseContact, CaseIdentity, CaseJob, CaseLanguage, CaseProject } from "@/case/types";
import {
  basicDetails,
  educationInfo,
  experienceInfo,
  LanguagesData,
  profileLinks,
  projectsData,
} from "@/constants/data";

const present = (value: string | null | undefined) => (value && value.trim() ? value : null);

const projects: CaseProject[] = projectsData.map(
  ({ id, title, description, skills, thumbnail, url, code, writeup }) => ({
    id,
    title,
    description,
    skills,
    thumbnail: present(thumbnail),
    url: present(url),
    code: present(code),
    writeup: present(writeup),
  })
);

// Only plain data crosses to the client; the icon-heavy data module stays on the server.
const jobs: CaseJob[] = experienceInfo.map(
  ({ id, role, company, location, context, points, blockquote, start, end }) => ({
    id,
    role,
    company,
    location,
    context,
    points,
    quote: blockquote ?? null,
    start,
    end,
  })
);

const languages: CaseLanguage[] = LanguagesData.map(({ id, name, skillLevel, proficiency, description }) => ({
  id,
  name,
  level: skillLevel,
  proficiency,
  description,
}));

const contact: CaseContact = {
  email: basicDetails.email,
  phone: basicDetails.phone,
  whatsapp: `https://wa.me/${basicDetails.phone.replace(/\D/g, "")}`,
  // The portfolio link only leads to the classic version of this site, so the contact desk leaves it out.
  links: profileLinks
    .filter((link) => link.id !== "portfolio")
    .map(({ id, label, handle, url }) => ({ id, label, handle, url })),
};

// Drop a photo at public/case/subject.jpg (or .jpeg, .png, .webp) and the ID card shows it, halftoned.
const PHOTO_FILES = ["subject.jpg", "subject.jpeg", "subject.png", "subject.webp"];
const photoFile = PHOTO_FILES.find((file) => existsSync(join(process.cwd(), "public", "case", file)));

const identity: CaseIdentity = {
  firstName: basicDetails.firstName,
  lastName: basicDetails.lastName,
  role: basicDetails.role,
  location: basicDetails.location,
  // experienceInfo is newest first, so the last job is where it all started.
  since: experienceInfo[experienceInfo.length - 1].start,
  languages: LanguagesData.map((language) => language.name),
  statement: basicDetails.professionalJourney,
  education: educationInfo.map(({ id, degree, school, start, end }) => ({
    id,
    degree,
    school,
    years: `${start} – ${end}`,
  })),
  links: profileLinks.map(({ id, label, handle, url }) => ({ id, label, handle, url })),
  photo: photoFile ? `/case/${photoFile}` : null,
};

export default function Home() {
  return (
    <CaseFile
      identity={identity}
      jobs={jobs}
      projects={projects}
      languages={languages}
      contact={contact}
      year={new Date().getFullYear()}
    />
  );
}
