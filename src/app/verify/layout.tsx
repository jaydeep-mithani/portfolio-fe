import type { Metadata } from "next";
import { Bangers, Black_Ops_One, Courier_Prime, Permanent_Marker } from "next/font/google";
import "@/case/case.css";

const comic = Bangers({ variable: "--font-comic", subsets: ["latin"], weight: "400" });
const stamp = Black_Ops_One({ variable: "--font-stamp", subsets: ["latin"], weight: "400" });
const typed = Courier_Prime({ variable: "--font-typed", subsets: ["latin"], weight: ["400", "700"] });
const marker = Permanent_Marker({ variable: "--font-marker", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Case File: Jaydeep Mithani | Verify Me",
  description:
    "An interactive case file. Verify Jaydeep Mithani's claims as a Full Stack Software Engineer, one piece of evidence at a time.",
};

export default function VerifyLayout({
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
