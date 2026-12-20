"use client";
/* eslint-disable @next/next/no-img-element -- static export with pre-sized WebP figures; next/image adds nothing here */

import { useRef } from "react";
import type { Figure } from "@/content/profile";
import { asset } from "@/lib/asset";

/** A mounted figure; activating it opens the full image in a modal lightbox. */
export function FigurePlate({ fig, label, priority = false }: { fig: Figure; label: string; priority?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <figure>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="mat group block w-full cursor-zoom-in text-left"
        aria-label={`Enlarge ${label}: ${fig.alt}`}
      >
        <img
          src={asset(fig.src)}
          width={fig.w}
          height={fig.h}
          alt={fig.alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-auto w-full transition-[filter] duration-500 group-hover:brightness-[1.03]"
        />
      </button>
      <figcaption className="mt-3 font-serif text-[0.95rem] leading-snug text-muted">
        <span className="smallcaps text-ink">{label}.</span> {fig.caption}
      </figcaption>

      <dialog
        ref={ref}
        onClick={() => ref.current?.close()}
        aria-label={fig.alt}
        className="m-auto max-h-[92vh] max-w-[min(96vw,1600px)] border border-rule bg-mat p-3 backdrop:bg-black/80"
      >
        <img src={asset(fig.src)} width={fig.w} height={fig.h} alt={fig.alt} className="h-auto max-h-[80vh] w-auto bg-white" />
        <div className="mt-2 flex items-start justify-between gap-6 font-sans text-xs text-muted">
          <span>{fig.caption}</span>
          <button type="button" className="shrink-0 hover:text-accent" onClick={() => ref.current?.close()}>Close ✕</button>
        </div>
      </dialog>
    </figure>
  );
}
