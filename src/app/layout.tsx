import type { Metadata } from "next";
import { Doto, Share_Tech, Share_Tech_Mono } from "next/font/google";
import "@/lib/fontawesome";
import "./globals.css";

const doto = Doto({
  variable: "--font-rouge-script",
  subsets: ["latin"],
  weight: ["400"],
});

const shareTech = Share_Tech({
  variable: "--font-share-tech",
  subsets: ["latin"],
  weight: ["400"],
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-share-tech",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://jaydeepmithani.vercel.app"),
  title: "Jaydeep Mithani | Full Stack Software Engineer",
  description:
    "Portfolio of Jaydeep Mithani, a Full Stack Software Engineer building fast, scalable web applications with React, Next.js, TypeScript, Node.js and PostgreSQL.",
  // Link previews show each page's own title and description, and the picture from opengraph-image.tsx.
  openGraph: { type: "website", url: "./" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${shareTech.variable} ${shareTechMono.variable} ${doto.variable} antialiased bg-gray-900 text-white overflow-x-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
