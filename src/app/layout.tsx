import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { ThemeScript } from "@/components/ThemeScript";
import { ClientOnly } from "@/components/ClientOnly";

export const metadata: Metadata = {
  title: "CLC1101 Final Trainer",
  description: "Local trainer for the CLC1101 Introductory Chinese final (Lessons 1–5).",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <Nav />
        <main className="mx-auto w-full max-w-5xl px-3 pb-24 pt-4 sm:px-6">
          <ClientOnly>{children}</ClientOnly>
        </main>
      </body>
    </html>
  );
}
