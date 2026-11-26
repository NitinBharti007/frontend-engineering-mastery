import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";
import "../styles/application-shell.css";
import "../styles/core-pages.css";

export const metadata: Metadata = {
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
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
