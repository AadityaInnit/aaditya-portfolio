import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, EB_Garamond, IBM_Plex_Mono, Inter } from "next/font/google";
import { WritingProvider } from "@/components/writing/WritingContext";
import { WritingDrawer } from "@/components/writing/WritingDrawer";
import { person } from "@/content/profile";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});
const garamond = EB_Garamond({ variable: "--font-garamond", subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

const description =
  "Aaditya Sameer Vichare: materials science and physics at IIT Bombay. Correlative microscopy, quantum-kernel benchmarking, spectroscopy automation, and writing.";

export const metadata: Metadata = {
  title: { default: person.name, template: `%s · ${person.shortName}` },
  description,
  authors: [{ name: person.name }],
  openGraph: { title: person.name, description, type: "profile" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3eee4" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0b09" },
  ],
};

// Runs before first paint: stored choice, else the OS preference, else dark (chiaroscuro).
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${cormorant.variable} ${garamond.variable} ${inter.variable} ${plexMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="grain min-h-screen">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-bg focus:px-4 focus:py-2 font-sans text-sm"
        >
          Skip to content
        </a>
        <WritingProvider>
          {children}
          <WritingDrawer />
        </WritingProvider>
      </body>
    </html>
  );
}
