import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Barunky Knižní Archív",
  description:
    "Osobní knihovna s láskou – 3D poličky, série, hodnocení hvězdičkami a slzičkami, roky 2024–2027 a přehledné grafy.",
  applicationName: "Barunky Knižní Archív",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Knížní Archív",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#1b3b29",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Když se po novém nasazení načetla stará stránka s odkazy na soubory, které už
 * neexistují, prohlížeč je odmítne stáhnout a React se nenastartuje – stránka
 * vypadá živě, ale nic nereaguje. Tento drobný skript to pozná a jednou stránku
 * obnoví (max. jednou za 20 sekund, aby nevznikla smyčka).
 */
const RECOVERY_SCRIPT = `(function(){var K="bk-recover-at",W=20000;function r(w){try{var l=Number(sessionStorage.getItem(K)||"0");if(Date.now()-l<W)return;sessionStorage.setItem(K,String(Date.now()))}catch(e){}if(window.console&&console.warn)console.warn("Obnovuji stránku po chybě načítání:",w);window.location.reload()}window.addEventListener("error",function(e){var t=e&&e.target;if(!t||!t.tagName)return;if(t.tagName==="SCRIPT")r("script")},true);window.addEventListener("unhandledrejection",function(e){var n=e&&e.reason;var s=String((n&&(n.name+" "+n.message))||n||"");if(/ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed/i.test(s))r("chunk")})})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="cs">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Jost:wght@300;400;500;600&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: RECOVERY_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
