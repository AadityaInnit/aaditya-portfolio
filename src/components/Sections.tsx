"use client";

import { certifications, distinctions, education, experience, honours, languages, music, person, service, siteLinks } from "@/content/profile";
import { SHACK_URL, shack, shackForeword, talk } from "@/content/writing";
import { useEffect, useMemo, useRef, useState } from "react";
import { CountUp } from "./fx/CountUp";
import { Tilt } from "./fx/Tilt";
import { PeriodicTable } from "./PeriodicTable";
import { Reveal } from "./Reveal";
import { useWriting } from "./writing/WritingContext";

/* ------------------------------------------------------------------ Curriculum */

export function Curriculum() {
  return (
    <div className="mt-14 grid gap-14 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
      <p className="eyebrow md:pt-2">Education</p>
      <ol className="space-y-8">
        {education.map((e, i) => (
          <Reveal as="li" delay={i * 90} key={e.degree} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-8">
            <div>
              <p className="text-2xl font-semibold leading-tight tracking-[-0.03em] md:text-3xl">{e.degree}</p>
              <p className="mt-1 text-muted">
                {e.school}
                {"extra" in e && e.extra ? ` · ${e.extra}` : ""}
              </p>
            </div>
            <p className="font-mono text-xs text-muted sm:pt-2">expected {e.year}</p>
          </Reveal>
        ))}
      </ol>

      <p className="eyebrow md:pt-2">Experience</p>
      <Timeline>
        {experience.map((x, i) => (
          <Reveal as="li" delay={Math.min(i, 4) * 90} key={`${x.role}-${x.date}`} className="timeline-item relative grid gap-1 pl-8 sm:grid-cols-[1fr_auto] sm:gap-8">
            <span aria-hidden className="timeline-dot absolute left-[-4px] top-[0.55em] h-[9px] w-[9px] rounded-full border border-rule bg-bg" />
            <div>
              <p className="text-xl font-semibold leading-tight tracking-[-0.03em] md:text-2xl">{x.role}</p>
              <p className="mt-1 text-muted">
                {x.org}
                {x.place ? ` · ${x.place}` : ""}
                {x.href && (
                  <>
                    {" · "}
                    <a href={x.href} target="_blank" rel="noreferrer" className="link-quiet text-ink">link ↗</a>
                  </>
                )}
              </p>
              <ul className="mt-3 space-y-1.5">
                {x.points.map((pt) => (
                  <li key={pt} className="flex gap-3">
                    <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-accent" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="font-mono text-xs text-muted sm:pt-2">{x.date}</p>
          </Reveal>
        ))}
      </Timeline>

      <p className="eyebrow md:pt-2">Tools</p>
      <PeriodicTable />
    </div>
  );
}

/** The experience list with a rail that fills as you scroll and dots that light as each role passes mid-screen. */
function Timeline({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), mid = window.innerHeight * 0.55;
      el.style.setProperty("--tl", String(Math.max(0, Math.min(1, (mid - r.top) / r.height))));
      el.querySelectorAll<HTMLElement>(".timeline-item").forEach((li) => { li.dataset.lit = String(li.getBoundingClientRect().top < mid); });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <ol ref={ref} className="relative space-y-10">
      <span aria-hidden className="timeline-rail"><span /></span>
      {children}
    </ol>
  );
}

/* ------------------------------------------------------------------ Honours */

export function Honours() {
  return (
    <div className="mt-14 space-y-16">
      <ul className="grid gap-px overflow-hidden rounded-[2px] border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
        {honours.map((h, i) => (
          <li
            key={h.text}
            className="spot flex flex-col justify-between gap-6 bg-bg p-7 transition-colors duration-500 hover:bg-surface"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
            }}
          >
            <CountUp value={h.figure} delay={i * 120} className="figure-mono text-5xl leading-none tabular-nums md:text-6xl" />
            <span className="text-[1.02rem] leading-snug text-muted">{h.text}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
        <p className="eyebrow md:pt-1">Also</p>
        <ul className="columns-1 gap-10 sm:columns-2">
          {distinctions.map((d) => (
            <li key={d} className="mb-3 break-inside-avoid border-l border-rule pl-4 leading-snug">{d}</li>
          ))}
        </ul>
        <p className="eyebrow md:pt-1">Service & outreach</p>
        <ul className="grid gap-6 sm:grid-cols-2">
          {service.map((s) => (
            <li key={s.role} className="border-t border-rule pt-3">
              <p className="text-lg font-semibold leading-tight tracking-[-0.02em]">{s.role}</p>
              <p className="font-mono text-xs text-muted">{s.date}</p>
              <p className="mt-2 leading-snug text-muted">{s.text}</p>
            </li>
          ))}
        </ul>
        <p className="eyebrow md:pt-1">Certificates</p>
        <ul className="grid gap-x-10 gap-y-2 sm:grid-cols-2">
          {certifications.map((c) => <li key={c} className="border-l border-rule pl-4 leading-snug">{c}</li>)}
        </ul>
        <p className="eyebrow md:pt-1">Languages</p>
        <ul className="flex flex-wrap gap-2">
          {languages.map((l) => (
            <li key={l.name} className="rounded-full border border-rule px-4 py-1.5 text-sm">
              {l.name} <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">· {l.level}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Writing teaser */

/** A single line from a poem in The Shack, changing every few seconds; click it to open the poem. */
function VerseLine() {
  const { open } = useWriting();
  const lines = useMemo(
    () =>
      shack.flatMap((p) =>
        p.form === "verse" && p.excerpt
          ? p.excerpt.filter((l) => l.trim().length >= 24 && l.trim().length <= 90).map((l) => ({ line: l.trim(), id: p.id, title: p.title }))
          : [],
      ),
    [],
  );
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const [paused, setPaused] = useState(false);
  const next = () => {
    setOut(true);
    window.setTimeout(() => {
      setI((k) => (k + 1 + Math.floor(Math.random() * Math.max(1, lines.length - 1))) % lines.length);
      setOut(false);
    }, 450);
  };
  useEffect(() => {
    if (paused || lines.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(next, 5200);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, lines.length]);
  if (!lines.length) return shackForeword?.excerpt ? <p className="mt-4 text-muted">{shackForeword.excerpt[0]}</p> : null;
  const cur = lines[i];
  return (
    <div className="mt-4 border-l-2 border-accent pl-5" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <button type="button" onClick={() => open(cur.id)} className="verse-line block text-left" data-out={out} aria-live="polite">
        <span className="block font-serif text-2xl italic leading-snug md:text-[2rem]">“{cur.line}”</span>
        <span className="mt-2 block font-sans text-[11px] uppercase tracking-[0.18em] text-muted">from {cur.title} · read it →</span>
      </button>
      <button type="button" onClick={next} className="link-quiet mt-4 font-sans text-xs uppercase tracking-[0.18em] text-muted">
        Another line ↻
      </button>
    </div>
  );
}

export function Scripta() {
  const { open } = useWriting();
  return (
    <div className="mt-14 grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Tilt className="h-full">
      <button
        type="button"
        onClick={() => open(talk.id)}
        className="group mat flex h-full w-full flex-col justify-between gap-10 text-left transition-colors hover:border-accent"
      >
        <span className="eyebrow">Talk · {talk.venue}</span>
        <span className="font-serif text-3xl italic leading-tight md:text-4xl">“{talk.title}”</span>
        <span className="link-quiet self-start font-sans text-xs uppercase tracking-[0.18em]">Open the codex →</span>
      </button>
      </Tilt>
      <div>
        <p className="eyebrow">A line from The Shack · {shack.length} pieces</p>
        <VerseLine />
        <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
          {shack.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => open(p.id)} className="link-quiet font-serif text-lg italic">
                {p.title}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-8 font-sans text-xs uppercase tracking-[0.18em] text-muted">
          Excerpts in the codex · full texts at{" "}
          <a href={SHACK_URL} target="_blank" rel="noreferrer" className="link-quiet text-ink">
            The Shack ↗
          </a>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Contact */

export function Epistulae() {
  const rows = [
    { k: "Email", v: person.email, href: `mailto:${person.email}` },
    { k: "LinkedIn", v: person.linkedin.replace(/^https:\/\/(www\.)?/, ""), href: person.linkedin },
    { k: "GitHub", v: person.github.replace(/^https:\/\//, ""), href: person.github },
    { k: "Writing", v: "The Rustic Recluse", href: siteLinks.recluse },
    { k: "Music", v: `${music.alias} on Spotify`, href: music.spotify },
  ];
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(person.email); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch {}
  };
  return (
    <ul className="mt-14 divide-y divide-rule border-y border-rule">
      {rows.map((r) => (
        <li
          key={r.k}
          className="group relative"
          onPointerMove={(e) => {
            // the arrow leans towards the pointer, a small magnet
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--ax", `${Math.max(-10, Math.min(18, (e.clientX - b.right + 60) / 6))}px`);
            e.currentTarget.style.setProperty("--ay", `${((e.clientY - b.top) / b.height - 0.5) * 10}px`);
          }}
          onPointerLeave={(e) => { e.currentTarget.style.setProperty("--ax", "0px"); e.currentTarget.style.setProperty("--ay", "0px"); }}
        >
          <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-surface transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-x-100" />
          <a
            href={r.href}
            target={r.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="relative grid grid-cols-[6rem_1fr_auto] items-baseline gap-4 py-6 transition-colors group-hover:text-accent md:grid-cols-[minmax(0,3fr)_minmax(0,8fr)_auto] md:px-2"
          >
            <span className="eyebrow">{r.k}</span>
            <span className="break-all text-2xl font-semibold tracking-[-0.03em] md:text-4xl">{r.v}</span>
            <span aria-hidden className="font-sans text-lg transition-transform duration-300" style={{ transform: "translate(var(--ax, 0px), var(--ay, 0px))" }}>→</span>
          </a>
          {r.k === "Email" && (
            <button
              type="button"
              onClick={copy}
              className="absolute right-12 top-1/2 hidden -translate-y-1/2 rounded-full border border-rule bg-bg px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:border-accent hover:text-accent md:block"
              aria-live="polite"
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
