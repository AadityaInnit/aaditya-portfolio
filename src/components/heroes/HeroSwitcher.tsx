"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { HeroAurora } from "./HeroAurora";
import { HeroBands } from "./HeroBands";
import { HeroFolders } from "./HeroFolders";
import { HeroGrover } from "./HeroGrover";
import { HeroIsing } from "./HeroIsing";

/** The five hero concepts, side by side for comparison. Choose with ?hero=1…5 or the pill at the bottom. */
export const HEROES = [
  { n: 1, name: "Folder stream", note: "the work drifts by on an endless diagonal", C: HeroFolders },
  { n: 2, name: "Anneal", note: "an Ising lattice cools into the name", C: HeroIsing },
  { n: 3, name: "Aurora", note: "light that leans in, type that swells", C: HeroAurora },
  { n: 4, name: "Band structure", note: "pick k, set the Fermi level", C: HeroBands },
  { n: 5, name: "Search", note: "Grover's algorithm, amplitude by amplitude", C: HeroGrover },
] as const;

const KEY = "hero-concept";
const EVENT = "hero-concept-change";

function read(): number {
  try {
    const q = Number(new URLSearchParams(window.location.search).get("hero"));
    if (q >= 1 && q <= HEROES.length) return q;
    const s = Number(localStorage.getItem(KEY));
    if (s >= 1 && s <= HEROES.length) return s;
  } catch {}
  return 1;
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("popstate", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("popstate", cb); };
}
function choose(n: number) {
  try {
    localStorage.setItem(KEY, String(n));
    const url = new URL(window.location.href);
    url.searchParams.set("hero", String(n));
    window.history.replaceState(window.history.state, "", url);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function HeroSwitcher() {
  const n = useSyncExternalStore(subscribe, read, () => 1);
  const hero = HEROES[n - 1];
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY < window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const step = (d: number) => choose(((n - 1 + d + HEROES.length) % HEROES.length) + 1);

  return (
    <section id="top" aria-label="Introduction" className="relative">
      <hero.C key={hero.n} />
      <div
        className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 transition-[opacity,transform] duration-500 ${visible ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
      >
        <div className="flex items-center gap-1 rounded-full border border-rule bg-bg/80 p-1 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.7)] backdrop-blur-md">
          <button type="button" onClick={() => step(-1)} className="rounded-full px-3 py-2 font-mono text-xs text-muted hover:text-accent" aria-label="Previous hero concept">←</button>
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Hero concept">
            {HEROES.map((h) => (
              <button
                key={h.n}
                type="button"
                role="radio"
                aria-checked={h.n === n}
                onClick={() => choose(h.n)}
                title={`${h.name}: ${h.note}`}
                className={`rounded-full px-2.5 py-1.5 font-mono text-[11px] tracking-[0.1em] transition-colors ${h.n === n ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}
              >
                {String(h.n).padStart(2, "0")}
              </button>
            ))}
          </div>
          <p className="hidden px-3 font-mono text-[11px] uppercase tracking-[0.14em] sm:block" aria-live="polite">
            <span className="text-accent">Hero</span> {hero.name}
          </p>
          <button type="button" onClick={() => step(1)} className="rounded-full px-3 py-2 font-mono text-xs text-muted hover:text-accent" aria-label="Next hero concept">→</button>
        </div>
      </div>
    </section>
  );
}
