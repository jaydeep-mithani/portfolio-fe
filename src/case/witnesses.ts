// Exhibit E's expert witnesses: the systems the subject worked on, testifying in their own words.
// Only the talking objects are invented. Every fact in a statement comes from the job record named by
// `jobId` in src/constants/data.ts, which the exhibit links as corroboration, so update both together.
// The one human witness isn't scripted here: it's the real testimonial from that data file.

export type WitnessIcon = "query" | "rails" | "production" | "pdf" | "kanban" | "storefront";

export type WitnessScript = {
  id: string;
  name: string;
  icon: WitnessIcon;
  jobId: string;
  statement: string;
  followUp: { question: string; answer: string };
};

export const EXPERT_WITNESSES: WitnessScript[] = [
  {
    id: "query",
    name: "The slow query (reformed)",
    icon: "query",
    jobId: "techbulls",
    statement:
      "I used to take about 7.63 seconds to load that page. Then the subject got to me, and now I'm done in about 33 milliseconds. I barely recognize myself.",
    followUp: {
      question: "How exactly did that happen?",
      answer: "On advice of counsel, I'll let the subject explain that one in the interview.",
    },
  },
  {
    id: "rails",
    name: "The legacy Rails codebase",
    icon: "rails",
    jobId: "techbulls",
    statement:
      "At least six of my features packed up and moved to React and Node.js. Their new architecture has better hours. They're not coming back.",
    followUp: { question: "Any hard feelings?", answer: "I'm legacy code. I'm used to being left." },
  },
  {
    id: "production",
    name: "Production",
    icon: "production",
    jobId: "techbulls",
    statement:
      "At least ten bugs used to live here, spread across different product pods. The subject tracked them down and fixed them. It's been very quiet lately.",
    followUp: { question: "Do you miss them?", answer: "Not even a little. Next question." },
  },
  {
    id: "pdf",
    name: "The PDF viewer",
    icon: "pdf",
    jobId: "hdm",
    statement:
      "Documents used to crawl onto my screen. The subject rebuilt me with React and HTML overlays, and now I load them 30% faster.",
    followUp: { question: "Is that all you do?", answer: "I also highlight things. I have strong opinions about margins." },
  },
  {
    id: "kanban",
    name: "The Kanban board",
    icon: "kanban",
    jobId: "xora",
    statement:
      "I hold over 1,000 records, with filters and recurring tasks. The subject built me to handle every one of them.",
    followUp: { question: "Anything you'd like to add?", answer: "I'm a board. I don't add, I filter." },
  },
  {
    id: "storefront",
    name: "Hairhouse's storefront",
    icon: "storefront",
    jobId: "bonzark",
    statement:
      "At least 20 of my frontend modules were built by the subject, and every one of them is responsive.",
    followUp: { question: "Favorite customer?", answer: "Anyone who checks out." },
  },
];
