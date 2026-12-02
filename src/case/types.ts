// Plain job data handed from the server page to the client case file.
export type CaseJob = {
  id: string;
  role: string;
  company: string;
  location: string;
  context: string | null;
  points: string[];
  start: string;
  end: string;
};
