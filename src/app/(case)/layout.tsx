import { Bangers, Black_Ops_One, Courier_Prime, Permanent_Marker } from "next/font/google";
import "@/case/case.css";

const comic = Bangers({ variable: "--font-comic", subsets: ["latin"], weight: "400" });
const stamp = Black_Ops_One({ variable: "--font-stamp", subsets: ["latin"], weight: "400" });
const typed = Courier_Prime({ variable: "--font-typed", subsets: ["latin"], weight: ["400", "700"] });
const marker = Permanent_Marker({ variable: "--font-marker", subsets: ["latin"], weight: "400" });

// The case file is the front page, so it keeps the site's own title and description from the root
// layout: in search results and link previews, "Case File: <name>" could pass for a court case.
export default function CaseLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`case-root ${comic.variable} ${stamp.variable} ${typed.variable} ${marker.variable}`}>
      {children}
    </div>
  );
}
