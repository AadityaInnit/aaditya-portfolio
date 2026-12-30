"use client";

import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

/**
 * An image that zooms to fill the screen when clicked (a same-document view transition, so it grows from
 * where it sits), then pans with the pointer when it is larger than the viewport. Esc or a click closes it.
 */
export function Lightbox({ src, alt, width, height, className = "", children }: {
  src: string; alt: string; width: number; height: number; className?: string; children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const big = useRef<HTMLImageElement>(null);
  const name = `lb-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const swap = (next: boolean) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const go = () => flushSync(() => setOpen(next));
    if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) doc.startViewTransition(go);
    else go();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") swap(false); };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => swap(true)} className="group relative block w-full cursor-zoom-in" aria-label={`Enlarge: ${alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={src} alt={alt} width={width} height={height} loading="lazy"
          className={className}
          style={{ viewTransitionName: open ? "none" : name }}
        />
        <span aria-hidden className="pointer-events-none absolute right-3 top-3 rounded-full bg-bg/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">Zoom ⤢</span>
        {children}
      </button>
      {open && (
        <div
          role="dialog" aria-modal="true" aria-label={alt}
          className="fixed inset-0 z-[80] flex cursor-zoom-out items-center justify-center bg-bg/92 p-4 backdrop-blur-md md:p-10"
          onClick={() => swap(false)}
          onPointerMove={(e) => {
            const el = big.current;
            if (!el) return;
            const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
            el.style.transform = `translate(${(-x * 4).toFixed(2)}%, ${(-y * 4).toFixed(2)}%) scale(1.02)`;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={big} src={src} alt={alt} width={width} height={height} className="max-h-full max-w-full rounded-[4px] bg-white object-contain shadow-2xl transition-transform duration-300 ease-out" style={{ viewTransitionName: name }} />
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Esc or click to close</p>
        </div>
      )}
    </>
  );
}
