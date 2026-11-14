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
    default: "Vetrum",
    template: "%s - Vetrum",
  },
  description:
    "Vetrum is a defense review platform for academic projects and startup pitches. Ingest a dossier, face three agent judges, and pressure-test every claim before the real presentation.",
  keywords: [
    "academic defense",
    "multi-agent",
    "cross-examination",
    "RAG",
    "thesis review",
    "startup pitch",
    "Vetrum",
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

const PREFERENCE_BOOTSTRAP = `(function(){try{var t=localStorage.getItem("vetrum:theme");if(t!=="light"&&t!=="dark"){t=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";}var r=document.documentElement;r.setAttribute("data-theme",t);r.classList.toggle("dark",t==="dark");if(localStorage.getItem("vetrum:sidebar-collapsed")==="1"){r.setAttribute("data-sidebar","collapsed");}var l=localStorage.getItem("vetrum:lang");if(l!=="cn"&&l!=="en"){var n=(navigator.language||"").toLowerCase();l=n.indexOf("en")===0?"en":"cn";}r.lang=l==="cn"?"zh-CN":"en";r.setAttribute("data-lang",l);}catch(e){}})();`;

/**
 * Netlify injects a HUD script on published sites that appends an <iframe> to
 * <body> as soon as it runs. That extra node lands before React hydrates, so
 * the client tree no longer matches the server HTML and React throws #418/#423
 * on every page. Hold back body-level iframe appends until AppProviders signals
 * that hydration has finished, with a timeout in case hydration never runs.
 */
const NETLIFY_HUD_GUARD = `(function(){try{var nativeAppend=Node.prototype.appendChild;var pending=[];var released=false;var release=function(){if(released)return;released=true;while(pending.length){try{nativeAppend.call(document.body,pending.shift());}catch(e){}}};Node.prototype.appendChild=function(child){try{if(!released&&this===document.body&&child&&child.nodeType===1&&child.tagName==="IFRAME"){pending.push(child);return child;}}catch(e){}return nativeAppend.call(this,child);};window.addEventListener("vetrum:hydrated",release);setTimeout(release,8000);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      data-lang="cn"
      data-theme="dark"
      suppressHydrationWarning
      className={`${jetbrainsMono.variable} dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCE_BOOTSTRAP }} />
        <script dangerouslySetInnerHTML={{ __html: NETLIFY_HUD_GUARD }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <MeshBackground />
        <AppProviders>
          <Sidebar />
          <OnboardingHint />
          <div className="app-shell flex min-h-screen flex-col transition-[padding-left] duration-300 ease-out lg:pl-[var(--sidebar-width)] print:pl-0">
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
