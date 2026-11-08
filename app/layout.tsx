import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { PageTransition } from "@/components/PageTransition";
import { Sidebar } from "@/components/Sidebar";
import { SiteFooter } from "@/components/SiteFooter";
import { OnboardingHint } from "@/components/OnboardingHint";
import { AppProviders } from "@/components/providers/AppProviders";
import { MeshBackground } from "@/components/ui/MeshBackground";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AegisDefense",
    template: "%s · AegisDefense",
  },
  description:
    "AegisDefense is a defense review platform for academic projects and startup pitches. Ingest a dossier, face three agent judges, and pressure-test every claim before the real presentation.",
  keywords: [
    "academic defense",
    "multi-agent",
    "cross-examination",
    "RAG",
    "thesis review",
    "startup pitch",
    "AegisDefense",
  ],
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#04060b" },
  ],
  colorScheme: "dark light",
};

const PREFERENCE_BOOTSTRAP = `(function(){try{var t=localStorage.getItem("aegis:theme");if(t!=="light"&&t!=="dark"){t=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";}document.documentElement.setAttribute("data-theme",t);var l=localStorage.getItem("aegis:lang");if(l==="cn"||l==="en"){document.documentElement.lang=l==="cn"?"zh-CN":"en";document.documentElement.setAttribute("data-lang",l);}}catch(e){}})();`;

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
      className={jetbrainsMono.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCE_BOOTSTRAP }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <MeshBackground />
        <AppProviders>
          <Sidebar />
          <OnboardingHint />
          <div className="flex min-h-screen flex-col lg:pl-[248px]">
            <Navbar />
            <main className="relative mx-auto w-full max-w-[1560px] flex-1 px-4 pb-8 md:px-6 lg:px-8 lg:pb-11">
              <PageTransition>{children}</PageTransition>
            </main>
            <SiteFooter />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
