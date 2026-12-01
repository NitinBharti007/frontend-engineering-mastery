import type { Metadata } from "next";
import type { ReactNode } from "react";
import { sitePolicy } from "@/lib/site-metadata";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AppShell } from "@/components/layout/app-shell";
import { handbookSearchEntries } from "@/lib/handbook-source";
import "./globals.css";
import "../styles/application-shell.css";
import "../styles/core-pages.css";
import "../styles/mdx-reader.css";
import "../styles/documentation-components.css";
import "../styles/documentation-landing.css";
import "../styles/documentation-study.css";
import "../styles/interactive-learning.css";
import "../styles/documentation-practice.css";
import "../styles/auth.css";
import "../styles/learning-sync.css";

const policy = sitePolicy();

export const metadata: Metadata = {
  ...(policy.origin ? { metadataBase: new URL(policy.origin) } : {}),
  robots: { index: policy.index, follow: policy.index },
  title: {
    default: "Frontend Engineering Mastery",
    template: "%s | Frontend Engineering Mastery",
  },
  description:
    "Build things. Understand why. From web fundamentals to senior frontend engineering.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <AppShell chapterSearch={handbookSearchEntries()}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
