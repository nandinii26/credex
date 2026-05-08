import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Credex AI Spend Audit",
  description:
    "Audit AI tool spend, surface savings, and capture Credex-qualified leads.",
  metadataBase: new URL("https://credex.local"),
  openGraph: {
    title: "Credex AI Spend Audit",
    description:
      "Find overspend across Cursor, Copilot, Claude, ChatGPT, and API direct usage.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Credex AI Spend Audit",
    description:
      "Instant AI spend audit with public share links and Credex follow-up for high-savings cases.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${ibmPlexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
