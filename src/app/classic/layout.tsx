import type { Metadata } from "next";
import { CustomCursor, Nav, ScrollProgressIndicator } from "@/components";
import { Footer } from "@/sections";

export const metadata: Metadata = {
  title: "Jaydeep Mithani | Classic Portfolio",
};

// The original portfolio design. Its custom cursor, nav, scroll bar and footer live here
// (not in the root layout) so the case file on the front page doesn't inherit them.
export default function ClassicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <CustomCursor />
      <ScrollProgressIndicator />
      <Nav />
      {children}
      <Footer />
    </>
  );
}
