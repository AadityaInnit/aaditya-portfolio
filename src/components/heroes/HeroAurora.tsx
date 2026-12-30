"use client";

import { useEffect, useRef } from "react";
import { HeroButton, HeroEyebrow, HeroLede } from "./HeroCopy";

const WORDS: { text: string; italic?: boolean }[] = [{ text: "AADITYA" }, { text: "Sameer", italic: true }, { text: "VICHARE" }];

/**
 * Concept 3, "Aurora": the reference layout's ember/teal glow made physical. Three blurred light sources
 * drift on slow orbits and lean towards the pointer; the name is set in a variable font whose weight
 * swells under the cursor, letter by letter, like a magnifier made of type.
 */
export function HeroAurora() {
  const boxRef = useRef<HTMLDivElement>(null);
  const blobs = useRef<(HTMLDivElement | null)[]>([]);
  const letters = useRef<HTMLSpanElement[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = { x: 0.62, y: 0.4, tx: 0.62, ty: 0.4, active: false, px: -9999, py: -9999 };
    let raf = 0;
    const t0 = performance.now();
    let centers: { el: HTMLSpanElement; x: number; y: number; base: number }[] = [];
    const measure = () => {
      centers = letters.current.filter(Boolean).map((el) => {
        const r = el.getBoundingClientRect();
        return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 + window.scrollY, base: Number(el.dataset.base) };
      });
    };
    const loop = (t: number) => {
      const s = (t - t0) / 1000;
      p.x += (p.tx - p.x) * 0.05; p.y += (p.ty - p.y) * 0.05;
      const orbits = [
        { r: 0.18, w: 0.11, ph: 0, ax: 0.7, ay: 0.35 },
        { r: 0.22, w: -0.08, ph: 2, ax: 0.35, ay: 0.65 },
        { r: 0.15, w: 0.14, ph: 4, ax: 0.85, ay: 0.75 },
      ];
      orbits.forEach((o, i) => {
        const el = blobs.current[i];
        if (!el) return;
        const lean = i === 0 ? 0.55 : i === 1 ? 0.25 : 0.4;
        const x = o.ax + o.r * Math.cos(s * o.w + o.ph) + (p.x - o.ax) * lean;
        const y = o.ay + o.r * Math.sin(s * o.w * 1.3 + o.ph) + (p.y - o.ay) * lean;
        el.style.transform = `translate3d(${(x * 100).toFixed(2)}vw, ${(y * 100).toFixed(2)}svh, 0) translate(-50%, -50%) scale(${1 + 0.08 * Math.sin(s * 0.6 + i)})`;
      });
      for (const c of centers) {
        const dx = c.x - p.px, dy = c.y - window.scrollY - p.py;
        const f = p.active ? Math.exp(-(dx * dx + dy * dy) / (2 * 140 * 140)) : 0;
        const wght = c.base + (900 - c.base) * f;
        c.el.style.fontVariationSettings = `"wght" ${wght.toFixed(0)}`;
        c.el.style.fontWeight = wght.toFixed(0);
      }
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      p.tx = e.clientX / window.innerWidth; p.ty = e.clientY / window.innerHeight;
      p.px = e.clientX; p.py = e.clientY; p.active = true;
      if (reduce) requestAnimationFrame(loop);
    };
    const onLeave = () => { p.active = false; p.tx = 0.62; p.ty = 0.4; };
    measure();
    document.fonts.ready.then(measure);
    raf = requestAnimationFrame(loop);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener("pointermove", onMove); box.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
    };
  }, []);

  let li = 0;
  return (
    <div ref={boxRef} className="relative h-[100svh] min-h-[620px] overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-90 dark:opacity-100">
        {[
          "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 85%, transparent), transparent)",
          "radial-gradient(closest-side, color-mix(in oklab, var(--sea) 70%, transparent), transparent)",
          "radial-gradient(closest-side, color-mix(in oklab, #d23a3a 70%, transparent), transparent)",
        ].map((bg, i) => (
          <div
            key={i}
            ref={(el) => { blobs.current[i] = el; }}
            className="absolute left-0 top-0 rounded-full mix-blend-screen blur-[70px] will-change-transform dark:mix-blend-screen"
            style={{ width: ["52vw", "46vw", "34vw"][i], height: ["52vw", "46vw", "34vw"][i], background: bg, opacity: [0.55, 0.38, 0.35][i] }}
          />
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--bg)_85%)]" />
      </div>
      <div className="relative z-10 mx-auto flex h-full max-w-[84rem] flex-col justify-between px-5 pb-24 pt-28 md:px-10">
        <HeroEyebrow />
        <h1 className="hero-title select-none" aria-label="Aaditya Sameer Vichare">
          {WORDS.map((w) => (
            <span key={w.text} aria-hidden className={`rise block ${w.italic ? "pl-[0.06em] italic" : ""}`} style={{ "--delay": `${80 + 140 * WORDS.indexOf(w)}ms` } as React.CSSProperties}>
              {w.text.split("").map((ch) => {
                const base = w.italic ? 250 : 700;
                const k = li++;
                return (
                  <span
                    key={k}
                    ref={(el) => { if (el) letters.current[k] = el; }}
                    data-base={base}
                    className="inline-block transition-[font-weight] duration-75"
                    style={{ fontWeight: base, letterSpacing: w.italic ? "-0.045em" : "-0.055em" }}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <HeroLede />
          <HeroButton />
        </div>
      </div>
    </div>
  );
}
