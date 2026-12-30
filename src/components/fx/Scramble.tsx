"use client";

import { useCallback, useEffect, useRef } from "react";
import { useInView } from "../Reveal";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/\\|ψΔΣλπ∂∇";

/**
 * Text that decodes itself, letter by letter, the first time it scrolls into view, and again on hover.
 * The real text is always in the accessible name; only the visible glyphs churn.
 */
export function Scramble({ text, className = "", as: Tag = "span", hover = true, duration = 900 }: {
  text: string; className?: string; as?: "span" | "h1" | "h2" | "h3" | "p"; hover?: boolean; duration?: number;
}) {
  const [ref, seen] = useInView<HTMLElement>("0px 0px -8% 0px");
  const out = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);

  const run = useCallback(() => {
    const el = out.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = text; return; }
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const order = text.split("").map((_, i) => i / text.length * 0.7 + Math.random() * 0.3);
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        s += ch === " " || p >= order[i] ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = s;
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, duration]);

  useEffect(() => { if (seen) run(); }, [seen, run]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <Tag ref={ref as React.Ref<never>} className={className} aria-label={text} onPointerEnter={hover ? run : undefined}>
      <span ref={out} aria-hidden>{text}</span>
    </Tag>
  );
}
