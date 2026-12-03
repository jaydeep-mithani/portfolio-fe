import { CustomCursor, Nav, ScrollProgressIndicator } from "@/components";
import { Footer } from "@/sections";

// The original portfolio design. Its custom cursor, nav, scroll bar and footer live here
// (not in the root layout) so other experiences, like the /verify case file, don't inherit them.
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
