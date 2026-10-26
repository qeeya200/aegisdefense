import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import { SiteFooter } from "@/components/SiteFooter";
import { AppProviders } from "@/components/providers/AppProviders";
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
    default: "AegisDefense — Multi-Agent Defense Studio",
    template: "%s // AegisDefense",
  },
  description:
    "AegisDefense is a multi-agent defense studio for academic projects and startup pitches. Ingest a dossier, face three specialist examiners, and pressure-test every claim before the real room.",
  keywords: [
    "academic defense",
    "multi-agent",
    "cross-examination",
    "RAG",
    "thesis review",
    "startup pitch",
    "AegisDefense",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#04060b" },
  ],
  colorScheme: "dark light",
};

const PREFERENCE_BOOTSTRAP = `(function(){try{var t=localStorage.getItem("aegis:theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}var l=localStorage.getItem("aegis:lang");if(l==="cn"||l==="en"){document.documentElement.lang=l==="cn"?"zh-CN":"en";document.documentElement.setAttribute("data-lang",l);}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCE_BOOTSTRAP }} />
      </head>
      <body className="min-h-screen bg-void font-sans antialiased">
        <AppProviders>
          <div className="site-backdrop" aria-hidden="true" />
          <Sidebar />
          <div className="flex min-h-screen flex-col lg:pl-[248px]">
            <Navbar />
            <main className="mx-auto w-full max-w-[1560px] flex-1 px-4 py-8 md:px-6 lg:px-8 lg:py-11">
              {children}
            </main>
            <SiteFooter />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
