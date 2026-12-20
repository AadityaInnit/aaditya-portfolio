"use client";
/* eslint-disable @next/next/no-img-element -- static export with pre-sized WebP figures */

import { useEffect, useRef, useState } from "react";
import { catalogue, plates, type Figure, type Plate } from "@/content/profile";
import { asset } from "@/lib/asset";
import { KymographSchematic } from "./KymographSchematic";

const SLIDES = plates.length + 1; // the projects, then a closing card for the catalogue
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Selected work as a pinned deck: the stage sticks to the viewport and each card
 * pops onto the stack as you scroll. The page moves on only after the last card.
 * With reduced motion the cards are simply laid out one after another (see globals.css).
 */
export function WorkDeck() {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [pinned, setPinned] = useState(true);
  const [zoom, setZoom] = useState<Figure | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPinned(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const travel = Math.max(1, r.height - vh);
      const offset = -r.top;
      const p = Math.min(1, Math.max(0, offset / travel));
      bar.current?.style.setProperty("--deck-p", p.toFixed(4));
      setEntered(r.top < vh * 0.55);
      // each card owns one viewport of scroll; switch a little before the midpoint so it feels responsive
      setActive(Math.min(SLIDES - 1, Math.max(0, Math.floor(offset / vh + 0.4))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (zoom) dialog.current?.showModal();
  }, [zoom]);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + i * window.innerHeight;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const state = (i: number) => (!entered && i === 0 ? "future" : i === active ? "active" : i < active ? "past" : "future");

  return (
    <div ref={track} className="deck-track" style={{ "--slides": SLIDES } as React.CSSProperties}>
      <div className="deck-stage">
        <div className="deck-frame">
          {plates.map((p, i) => (
            <article
              key={p.id}
              id={p.id}
              aria-labelledby={`${p.id}-title`}
              className="deck-card"
              data-state={state(i)}
              style={{ "--depth": Math.max(0, active - i) } as React.CSSProperties}
              inert={pinned && i !== active ? true : undefined}
            >
              <ProjectCard p={p} index={i} onZoom={setZoom} />
            </article>
          ))}
          <article
            className="deck-card"
            data-state={state(plates.length)}
            aria-labelledby="deck-more-title"
            inert={pinned && active !== plates.length ? true : undefined}
          >
            <MoreCard />
          </article>
        </div>

        {/* rail: where you are in the deck */}
        <nav aria-label="Projects" className="deck-rail">
          {Array.from({ length: SLIDES }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-current={i === active ? "step" : undefined}
              aria-label={i < plates.length ? `Project ${i + 1}: ${plates[i].title}` : "More projects"}
              className="group flex items-center gap-3"
            >
              <span className={`font-mono text-[11px] transition-colors ${i === active ? "text-accent" : "text-muted group-hover:text-ink"}`}>{pad(i + 1)}</span>
              <span className={`h-px bg-current transition-all duration-500 ${i === active ? "w-10 text-accent" : "w-4 text-rule group-hover:w-6"}`} />
            </button>
          ))}
        </nav>
        <div ref={bar} aria-hidden className="deck-progress">
          <span />
        </div>
      </div>

      {zoom && (
        <dialog
          ref={dialog}
          onClose={() => setZoom(null)}
          onClick={() => dialog.current?.close()}
          aria-label={zoom.alt}
          className="lightbox m-auto max-h-[92vh] max-w-[min(96vw,1600px)] border border-rule bg-mat p-3 backdrop:bg-black/80"
        >
          <img src={asset(zoom.src)} width={zoom.w} height={zoom.h} alt={zoom.alt} className="h-auto max-h-[80vh] w-auto bg-white" />
          <div className="mt-2 flex items-start justify-between gap-6 font-sans text-xs text-muted">
            <span>{zoom.caption}</span>
            <button type="button" className="shrink-0 hover:text-accent" onClick={() => dialog.current?.close()}>Close ✕</button>
          </div>
        </dialog>
      )}
    </div>
  );
}

function ProjectCard({ p, index, onZoom }: { p: Plate; index: number; onZoom: (f: Figure) => void }) {
  const [fig, setFig] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const current = p.figures[fig];

  return (
    <div className="flip h-full" data-flipped={flipped}>
      {/* front */}
      <div className="flip-face card-surface flex h-full flex-col gap-5 p-5 md:grid md:grid-cols-12 md:gap-10 md:p-10" aria-hidden={flipped} inert={flipped ? true : undefined}>
        <div className="flex shrink-0 flex-col md:min-h-0 md:col-span-5">
          <p className="eyebrow">
            Project {pad(index + 1)} <span className="text-rule">/</span> {pad(plates.length)} · {p.date}
          </p>
          <h3 id={`${p.id}-title`} className="mt-3 text-[clamp(1.8rem,3.4vw,3rem)] leading-[1.02]">{p.title}</h3>
          <p className="mt-2 font-serif text-lg italic text-muted md:text-xl">{p.subtitle}</p>
          <p className="mt-5 hidden leading-relaxed md:line-clamp-5 lg:line-clamp-6">{p.summary}</p>

          <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 md:mt-7">
            {p.findings.map((f, i) => (
              <li key={f.label} className={`border-l border-accent/60 pl-3 ${i > 1 ? "hidden md:block" : ""}`}>
                <p className="numeral text-[1.35rem] leading-tight md:text-[1.6rem]">{f.value}</p>
                <p className="mt-1 font-sans text-[0.66rem] uppercase tracking-[0.12em] text-muted">{f.label}</p>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-sm md:mt-auto md:pt-5">
            <button type="button" onClick={() => setFlipped(true)} className="link-quiet">Caveats & details ↻</button>
            {p.link && <a href={p.link.href} target="_blank" rel="noopener noreferrer" className="link-quiet">{p.link.label} ↗</a>}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:col-span-7">
          {p.schematic === "kymograph" ? (
            <div className="min-h-0 flex-1 overflow-hidden [&_figcaption]:hidden md:[&_figcaption]:block">
              <KymographSchematic />
            </div>
          ) : current ? (
            <>
              <button
                type="button"
                onClick={() => onZoom(current)}
                className="figure-well group relative min-h-0 flex-1 cursor-zoom-in overflow-hidden"
                aria-label={`Enlarge figure: ${current.alt}`}
              >
                {p.figures.map((f, i) => (
                  <img
                    key={f.src}
                    src={asset(f.src)}
                    width={f.w}
                    height={f.h}
                    alt={i === fig ? f.alt : ""}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 m-auto max-h-full max-w-full object-contain transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                    style={{ opacity: i === fig ? 1 : 0, transform: `scale(${i === fig ? 1 : 0.97})` }}
                  />
                ))}
                <span className="pointer-events-none absolute bottom-2 right-2 bg-black/60 px-2 py-1 font-sans text-[10px] uppercase tracking-[0.16em] text-white opacity-0 transition-opacity group-hover:opacity-100">
                  Enlarge
                </span>
              </button>
              <p className="mt-3 line-clamp-2 font-serif text-[0.92rem] leading-snug text-muted">{current.caption}</p>
              {p.figures.length > 1 && (
                <div className="mt-3 flex gap-2" role="group" aria-label="Choose figure">
                  {p.figures.map((f, i) => (
                    <button
                      key={f.src}
                      type="button"
                      onClick={() => setFig(i)}
                      aria-pressed={i === fig}
                      aria-label={`Figure ${i + 1}`}
                      className={`h-12 w-20 overflow-hidden border bg-white transition-all duration-300 md:h-14 md:w-24 ${
                        i === fig ? "border-accent opacity-100" : "border-rule opacity-55 hover:opacity-90"
                      }`}
                    >
                      <img src={asset(f.src)} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>

      {/* back: the honest part */}
      <div className="flip-face flip-back card-surface flex h-full flex-col overflow-y-auto p-6 md:p-12" aria-hidden={!flipped} inert={!flipped ? true : undefined}>
        <p className="eyebrow text-accent">Caveats</p>
        <p className="mt-4 max-w-[46rem] font-display text-[clamp(1.4rem,2.4vw,2.1rem)] leading-snug">{p.honesty}</p>
        <p className="mt-6 max-w-[46rem] leading-relaxed text-muted md:hidden">{p.summary}</p>
        <dl className="mt-8 grid max-w-[46rem] gap-4 sm:grid-cols-2">
          <div className="border-t border-rule pt-2">
            <dt className="eyebrow">Built with</dt>
            <dd className="mt-1">{p.medium}</dd>
          </div>
          <div className="border-t border-rule pt-2">
            <dt className="eyebrow">Context</dt>
            <dd className="mt-1">{p.provenance}</dd>
          </div>
          {p.findings.map((f) => f.note && (
            <div key={f.label} className="border-t border-rule pt-2">
              <dt className="eyebrow">{f.value} · {f.label}</dt>
              <dd className="mt-1 text-muted">{f.note}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => setFlipped(false)} className="link-quiet mt-auto self-start pt-8 font-sans text-sm">↺ Back to the project</button>
      </div>
    </div>
  );
}

function MoreCard() {
  return (
    <div className="card-surface flex h-full flex-col justify-between p-6 md:p-12">
      <div>
        <p className="eyebrow">And {catalogue.length} more</p>
        <h3 id="deck-more-title" className="mt-3 text-[clamp(2rem,4vw,3.4rem)] leading-[1.02]">Smaller projects, teams and coursework</h3>
      </div>
      <ul className="more-list my-6 grid gap-x-10 gap-y-1 md:grid-cols-2">
        {catalogue.map((c, i) => (
          <li key={c.no} style={{ "--i": i } as React.CSSProperties} className="flex items-baseline gap-4 border-b border-rule py-2">
            <span className="font-mono text-[11px] text-accent">{pad(i + 4)}</span>
            <span className="font-display text-lg leading-tight md:text-2xl">{c.title}</span>
          </li>
        ))}
      </ul>
      <a href="#catalogue" className="link-quiet self-start font-sans text-sm">Keep scrolling for the full list ↓</a>
    </div>
  );
}
