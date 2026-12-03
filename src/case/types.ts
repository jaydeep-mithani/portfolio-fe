// Plain job data handed from the server page to the client case file.
export type CaseJob = {
  id: string;
  role: string;
  company: string;
  location: string;
  context: string | null;
  points: string[];
  quote: string | null;
  start: string;
  end: string;
};

// One project, shown as an evidence bag in Exhibit C.
export type CaseProject = {
  id: string;
  title: string;
  description: string;
  skills: string[];
  thumbnail: string | null;
  url: string | null;
  code: string | null;
};

// One language the subject speaks, for Exhibit F. `level` and `proficiency` are as claimed in the data.
export type CaseLanguage = {
  id: string;
  name: string;
  level: string;
  proficiency: number;
  description: string;
};

// How to reach the subject, for Exhibit G.
export type CaseContact = {
  email: string;
  phone: string;
  /** WhatsApp chat link built from the phone number. */
  whatsapp: string;
  links: { id: string; label: string; handle: string; url: string }[];
};

// Everything Exhibit A (identity) shows, gathered on the server from src/constants/data.ts.
export type CaseIdentity = {
  firstName: string;
  lastName: string;
  role: string;
  location: string;
  since: string;
  languages: string[];
  statement: string;
  education: { id: string; degree: string; school: string; years: string }[];
  links: { id: string; label: string; handle: string; url: string }[];
  photo: string | null;
};
