import type { Metadata } from "next";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import "@fontsource-variable/geist";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";

import { getSiteUrl } from "@/lib/site-url";
import { StartupLoader } from "@/components/StartupLoader";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl ?? new URL("http://localhost:3000"),
  ...(siteUrl ? { alternates: { canonical: "/" } } : {}),
  title: `${PORTFOLIO_CONFIG.displayName} | AI/ML, Data Science & Software Portfolio`,
  description:
    "Personal portfolio of Chiruvella Ujwal Sree — Computer Science undergraduate specializing in Data Science, AI/ML applications, computer vision, and full-stack software development.",
  keywords: [
    "Ujwal Sree",
    "Chiruvella Ujwal Sree",
    "Data Science Portfolio",
    "AI ML Portfolio",
    "Software Development",
    "Python",
    "FastAPI",
    "React",
  ],
  authors: [{ name: PORTFOLIO_CONFIG.fullName }],
  openGraph: {
    type: "website",
    title: `${PORTFOLIO_CONFIG.displayName} | AI/ML, Data Science & Software Portfolio`,
    description: PORTFOLIO_CONFIG.summary,
    siteName: `${PORTFOLIO_CONFIG.displayName} Portfolio`,
  },
  twitter: {
    card: "summary_large_image",
    title: `${PORTFOLIO_CONFIG.displayName} | AI/ML, Data Science & Software Portfolio`,
    description: PORTFOLIO_CONFIG.summary,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <StartupLoader />
        <noscript><style>{".portfolio-startup { display: none !important; }"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
