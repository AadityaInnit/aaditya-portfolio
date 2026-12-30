"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { about, headline, honours, javaPrograms, music, offHours, person, siteLinks } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { asset } from "@/lib/asset";
import { FolderRow } from "./folders/FolderRow";
import { Tilt } from "./fx/Tilt";
import { Cassette } from "./playgrounds/Cassette";
import { JavaArcade } from "./playgrounds/JavaArcade";
import { Reveal } from "./Reveal";

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ Work: the folder row + an index */

const CATEGORIES = ["All", ...Array.from(new Set(projects.map((p) => p.category)))] as const;

export function Work() {
  const [cat, setCat] = useState<string>("All");
  const items = useMemo(() => (cat === "All" ? projects : projects.filter((p) => p.category === cat)), [cat]);
  return (
    <div className="mt-12">
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-center gap-2 px-5 md:px-10" role="group" aria-label="Filter folders">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${cat === c ? "border-ink bg-ink text-bg" : "border-rule text-muted hover:border-accent hover:text-accent"}`}
          >
            {c}
            <span className="ml-1.5 opacity-60">{c === "All" ? projects.length : projects.filter((p) => p.category === c).length}</span>
          </button>
        ))}
        <p className="ml-auto hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted lg:block">
          Drag · flick · scroll <span className="text-accent">/</span> click a folder to open it <span className="text-accent">/</span> click a sheet to enter
        </p>
      </div>
      <FolderRow key={cat} items={items} size={230} height={640} gap={34} angle={-18} className="mt-4" ariaLabel="Projects as folders" />
      <FolderIndex items={projects} />
    </div>
  );
}

/** A plain list of every folder: the accessible, scannable twin of the row. */
function FolderIndex({ items }: { items: Project[] }) {
  const [hover, setHover] = useState<Project | null>(null);
  const prev = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = prev.current;
    if (el) el.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 90}px) rotate(${Math.max(-6, Math.min(6, e.movementX * 0.6))}deg)`;
  };
  const first = hover?.sheets.find((x) => x.kind === "photo");
  const firstNote = hover?.sheets.find((x) => x.kind === "note");
  return (
    <div className="mx-auto mt-16 max-w-[84rem] px-5 md:px-10" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
      {/* a sheet from the hovered folder follows the pointer */}
      <div ref={prev} aria-hidden className="index-preview hidden w-56 md:block" style={{ opacity: hover ? 1 : 0 }}>
        {hover && (
          <div className="overflow-hidden rounded-[5px] bg-[#fbfaf7] text-[#1b1d1e] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)]">
            {first && first.kind === "photo" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset(first.src)} alt="" className="h-36 w-full object-cover" />
            ) : firstNote && firstNote.kind === "note" ? (
              <div className="p-4 font-mono text-[11px] leading-relaxed">
                <p className="mb-1 font-sans text-sm font-bold">{firstNote.title}</p>
                {firstNote.lines.slice(0, 4).map((l) => <p key={l}>{l}</p>)}
              </div>
            ) : null}
            <p className="border-t border-black/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-black/60">{hover.category} · {hover.date}</p>
          </div>
        )}
      </div>
      <p className="eyebrow mb-5">Index · {items.length} folders</p>
      <ol className="border-t border-rule">
        {items.map((p) => (
          <li key={p.slug} className="border-b border-rule">
            <Link
              href={`/work/${p.slug}/`}
              transitionTypes={["nav-forward"]}
              onPointerEnter={() => setHover(p)}
              onFocus={() => setHover(p)}
              onBlur={() => setHover(null)}
              className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-4 transition-colors hover:text-accent md:grid-cols-[4rem_minmax(0,5fr)_minmax(0,4fr)_9rem_2rem]"
            >
              <span className={`font-mono text-xs ${p.featured ? "text-accent" : "text-muted"}`}>[{pad(p.index)}]</span>
              <span className="text-lg font-semibold leading-tight tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-2 md:text-xl">{p.title}</span>
              <span className="hidden truncate text-sm text-muted md:block">{p.subtitle}</span>
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-muted md:block">{p.category}</span>
              <span aria-hidden className="text-right transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ About */

export function About() {
  return (
    <div className="mt-14 grid gap-12 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
      <div className="space-y-4">
        <p className="eyebrow">In brief</p>
        <p className="font-mono text-[12px] leading-relaxed text-muted">{headline}</p>
        <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-muted">{person.location}</p>
      </div>
      <div className="max-w-[48rem] space-y-6">
        <ScrollLit text={about[0]} className="text-2xl font-medium leading-snug tracking-[-0.02em] md:text-[2rem]" />
        {about.slice(1).map((para, i) => (
          <Reveal key={i} delay={i * 80}>
            <p className="text-lg leading-relaxed text-muted md:text-xl">{para}</p>
          </Reveal>
        ))}
        <p className="pt-2 font-serif text-xl italic text-muted">{person.role}; {person.minor.charAt(0).toLowerCase() + person.minor.slice(1)}.</p>
      </div>
    </div>
  );
}

/** A paragraph whose words light up, one after another, as it scrolls up through the viewport. */
function ScrollLit({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--lit", String(words.length)); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.5)));
      el.querySelectorAll<HTMLElement>("[data-w]").forEach((w) => { w.style.opacity = Number(w.dataset.w) / words.length < p ? "1" : "0.22"; });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [words.length]);
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => <span key={i} data-w={i} className="transition-opacity duration-300">{w}{i < words.length - 1 ? " " : ""}</span>)}
    </p>
  );
}

/* ------------------------------------------------------------------ Honours ticker */

/** An endless band of honours between the hero and the work; pauses under the pointer. */
export function Ticker() {
  const items = honours.map((h) => `${h.figure} ${h.text}`);
  return (
    <div className="marquee overflow-hidden border-y border-rule py-4" aria-label="Honours">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {items.map((t) => (
              <li key={t} className="flex items-center gap-6 whitespace-nowrap px-6 font-mono text-[12px] uppercase tracking-[0.14em] text-muted">
                <span>{t}</span><span className="text-accent">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Off the clock */

export function OffHours() {
  return (
    <div className="mt-14 space-y-20">
      <div className="grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
        <p className="eyebrow md:pt-1">Known for</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {offHours.map((o, i) => (
            <Reveal as="li" key={o} delay={i * 60} className="sm:odd:last:col-span-2">
              <Tilt className="flex h-full gap-4 rounded-[4px] border border-rule bg-surface p-5 transition-colors hover:border-accent">
                <span className="font-mono text-xs text-accent">{pad(i + 1)}</span>
                <span className="leading-snug">{o}</span>
              </Tilt>
            </Reveal>
          ))}
        </ul>
      </div>

      <div className="grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
        <div className="space-y-3">
          <p className="eyebrow">Music · {music.alias}</p>
          <p className="text-sm leading-snug text-muted">After {music.influences.join(", ")}.</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <a href={music.spotify} target="_blank" rel="noreferrer" className="rounded-full border border-rule px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] hover:border-accent hover:text-accent">Spotify ↗</a>
            <a href={music.apple} target="_blank" rel="noreferrer" className="rounded-full border border-rule px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] hover:border-accent hover:text-accent">Apple Music ↗</a>
          </div>
        </div>
        <Cassette />
      </div>

      <div className="grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
        <div className="space-y-3">
          <p className="eyebrow">Java codes · school years</p>
          <a href={siteLinks.java} target="_blank" rel="noreferrer" className="link-quiet text-sm text-muted">Source on The Rustic Recluse ↗</a>
        </div>
        <div className="space-y-6">
          <ul className="flex flex-wrap gap-2">
            {javaPrograms.map((j) => (
              <li key={j} className="rounded-[3px] border border-rule bg-surface px-3 py-1.5 font-mono text-[12px] transition-colors hover:border-accent hover:text-accent">{j}</li>
            ))}
          </ul>
          <p className="text-sm text-muted">Six of them, re-run in the browser:</p>
          <JavaArcade />
        </div>
      </div>
    </div>
  );
}
