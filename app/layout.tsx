import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Aegis Defense Studio — Cyber Defense & Mentor Studio",
    template: "%s // Aegis Defense Studio",
  },
  description:
    "An adversarial multi-agent defense simulation studio for academic projects and startup pitches. Ingest a dossier, arm the agent council, and pressure-test every claim.",
  keywords: [
    "academic defense",
    "multi-agent",
    "RAG",
    "thesis review",
    "startup pitch",
    "cyber defense simulator",
  ],
};

export const viewport: Viewport = {
  themeColor: "#04060b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-void font-sans antialiased">
        <div className="site-backdrop" aria-hidden="true" />
        <Sidebar />
        <div className="flex min-h-screen flex-col lg:pl-[248px]">
          <Navbar />
          <main className="mx-auto w-full max-w-[1560px] flex-1 px-4 py-7 md:px-6 lg:px-8 lg:py-9">
            {children}
          </main>
          <footer className="border-t border-white/[0.045] px-4 py-4 md:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1560px] flex-col gap-2 font-mono text-[8px] uppercase tracking-[0.19em] text-slate-700 sm:flex-row sm:items-center sm:justify-between">
              <span>Aegis Defense Studio // Adversarial intelligence layer</span>
              <span className="flex items-center gap-3">
                <span className="text-emerald-300/50">Secure channel</span>
                <span className="h-1 w-1 rounded-full bg-slate-700" />
                <span>AES-256 / local session</span>
              </span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
