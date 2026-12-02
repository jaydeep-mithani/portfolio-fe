import type { Achievement, ExhibitId } from "./progress";

// Every achievement in the case file, in one place, so Exhibit G can show the whole shelf.
// Hidden ones stay "classified" there until they're earned.
export type CaseAchievement = Achievement & { exhibit: ExhibitId; hidden: boolean };

export const KNOW_YOUR_CANDIDATE: CaseAchievement = {
  id: "know-your-candidate",
  title: "Know Your Candidate",
  description: "All four identity checks passed. Exhibit A is closed.",
  exhibit: "A",
  hidden: false,
};

export const FINE_PRINT: CaseAchievement = {
  id: "fine-print",
  title: "Fine Print",
  description: "You decoded the machine-readable zone. Almost nobody does.",
  exhibit: "A",
  hidden: true,
};

export const FIRST_STAMP: CaseAchievement = {
  id: "first-stamp",
  title: "Rubber Stamp Rookie",
  description: "You verified your first record.",
  exhibit: "B",
  hidden: false,
};

export const BACKGROUND_CHECK: CaseAchievement = {
  id: "background-check",
  title: "Background Check",
  description: "All four employment records verified. Exhibit B is closed.",
  exhibit: "B",
  hidden: false,
};

export const CHAIN_OF_CUSTODY: CaseAchievement = {
  id: "chain-of-custody",
  title: "Chain of Custody",
  description: "Every item inspected. Exhibit C is closed.",
  exhibit: "C",
  hidden: false,
};

export const FIELD_WORK: CaseAchievement = {
  id: "field-work",
  title: "Field Work",
  description: "You left the case file to check the evidence yourself.",
  exhibit: "C",
  hidden: true,
};

export const LAB_RESULTS: CaseAchievement = {
  id: "lab-results",
  title: "Lab Results Are In",
  description: "Prints lifted and every tray analyzed. Exhibit D is closed.",
  exhibit: "D",
  hidden: false,
};

// The toast names the trace (it depends on the data); the shelf uses this general description.
export const PRIME_SUSPECT: CaseAchievement = {
  id: "prime-suspect",
  title: "Prime Suspect",
  description: "You found the trace that turns up in more places than any other.",
  exhibit: "D",
  hidden: true,
};

export const CREDIBLE_WITNESSES: CaseAchievement = {
  id: "credible-witnesses",
  title: "Credible Witnesses",
  description: "Every witness interviewed. Exhibit E is closed.",
  exhibit: "E",
  hidden: false,
};

export const LEADING_QUESTION: CaseAchievement = {
  id: "leading-question",
  title: "Leading Question",
  description: "You asked a follow-up. The witness did not appreciate it.",
  exhibit: "E",
  hidden: true,
};

export const POLYGLOT: CaseAchievement = {
  id: "polyglot",
  title: "Polyglot",
  description: "Every station found. Exhibit F is closed.",
  exhibit: "F",
  hidden: false,
};

export const FINE_TUNING: CaseAchievement = {
  id: "fine-tuning",
  title: "Fine Tuning",
  description: "You tuned in a station by hand. Who needs a Seek button?",
  exhibit: "F",
  hidden: true,
};

export const CASE_CLOSED: CaseAchievement = {
  id: "case-closed",
  title: "Case Closed",
  description: "All seven exhibits verified. The subject checks out.",
  exhibit: "G",
  hidden: false,
};

export const JUMPED_TO_CONCLUSIONS: CaseAchievement = {
  id: "jumped-to-conclusions",
  title: "Jumped to Conclusions",
  description: "You stamped the verdict with exhibits still open. Bold.",
  exhibit: "G",
  hidden: true,
};

export const OPEN_LINE: CaseAchievement = {
  id: "open-line",
  title: "Open Line",
  description: "You reached out to the subject. Expect a reply.",
  exhibit: "G",
  hidden: true,
};

export const ACHIEVEMENTS: CaseAchievement[] = [
  KNOW_YOUR_CANDIDATE,
  FINE_PRINT,
  FIRST_STAMP,
  BACKGROUND_CHECK,
  CHAIN_OF_CUSTODY,
  FIELD_WORK,
  LAB_RESULTS,
  PRIME_SUSPECT,
  CREDIBLE_WITNESSES,
  LEADING_QUESTION,
  POLYGLOT,
  FINE_TUNING,
  CASE_CLOSED,
  JUMPED_TO_CONCLUSIONS,
  OPEN_LINE,
];
