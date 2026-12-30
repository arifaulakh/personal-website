import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider } from "../components/ThemeProvider";
import ThemeToggle from "../components/ThemeToggle";
import "../styles/globals.css";

// IBM Plex Sans, kept in the repo so a build never depends on Google Fonts. One variable file
// covers both weights. The range is Google's Latin set: other characters use the system font.
const plex = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin.woff2", weight: "500", style: "normal" },
  ],
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aaulakh.com"),
  title: {
    default: "Arif Aulakh",
    template: "%s | Arif Aulakh",
  },
  description:
    "Arif Aulakh is a software engineer at Clasp, based in New York.",
  keywords: [
    "Arif Aulakh",
    "Clasp",
    "Software Engineer",
    "New York",
    "University of Toronto",
  ],
  openGraph: {
    title: "Arif Aulakh",
    description:
      "Software engineer at Clasp, based in New York.",
    url: "https://aaulakh.com",
    type: "website",
  },
  icons: { icon: "/favicon.ico" },
  twitter: {
    card: "summary_large_image",
    site: "@arifaulakh",
    creator: "@arifaulakh",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plex.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="site-shell">
            <header className="site-header">
              <nav aria-label="Primary navigation">
                <Link className="site-name" href="/">
                  Arif Aulakh
                </Link>
                <Link href="/posts">Posts</Link>
                <Link href="/reading">Reading</Link>
                <ThemeToggle />
              </nav>
            </header>

            <main>{children}</main>

            <footer className="site-footer">
              <a href="mailto:arifaulakh@gmail.com">Email</a>
              <a href="https://github.com/arifaulakh">GitHub</a>
              <a href="https://www.linkedin.com/in/arifaulakh">LinkedIn</a>
              <a href="https://x.com/arifaulakh">X</a>
            </footer>
          </div>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
