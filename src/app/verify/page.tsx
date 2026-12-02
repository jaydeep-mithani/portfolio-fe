import CaseFile from "@/case/CaseFile";
import type { CaseJob } from "@/case/types";
import { basicDetails, experienceInfo } from "@/constants/data";

// Only plain data crosses to the client; the icon-heavy data module stays on the server.
const jobs: CaseJob[] = experienceInfo.map(({ id, role, company, location, context, points, start, end }) => ({
  id,
  role,
  company,
  location,
  context,
  points,
  start,
  end,
}));

export default function VerifyPage() {
  return <CaseFile jobs={jobs} location={basicDetails.location} year={new Date().getFullYear()} />;
}
