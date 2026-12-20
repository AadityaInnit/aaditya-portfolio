"use client";

import { distinctions, education, experience, honours, instruments, person, service } from "@/content/profile";
import { SHACK_URL, shack, shackForeword, talk } from "@/content/writing";
import { useEffect, useMemo, useState } from "react";
import { Reveal, useInView } from "./Reveal";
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
              <p className="font-display text-2xl leading-tight md:text-3xl">{e.degree}</p>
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
      <ol className="space-y-10">
        {experience.map((x, i) => (
          <Reveal as="li" delay={i * 90} key={x.role} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-8">
            <div>
              <p className="font-display text-2xl leading-tight md:text-3xl">{x.role}</p>
              <p className="mt-1 text-muted">{x.org}</p>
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
      </ol>

      <p className="eyebrow md:pt-2">Tools</p>
      <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {Object.entries(instruments).map(([k, v]) => (
          <div key={k} className="border-t border-rule pt-3">
            <dt className="smallcaps text-sm text-muted">{k}</dt>
            <dd className="mt-1 font-mono text-[13px] leading-relaxed">{v.join(" · ")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------------------------------------------ Honours */

/** An engraved figure that counts up from zero the first time it is seen ("75th", "99.83", "AA"). */
function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const m = value.match(/^([\d.]+)(.*)$/);
  const target = m ? parseFloat(m[1]) : 0;
  const decimals = m && m[1].includes(".") ? m[1].split(".")[1].length : 0;
  const [shown, setShown] = useState(m ? (0).toFixed(decimals) + m[2] : value);
  useEffect(() => {
    if (!seen || !m) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let start = 0;
    const dur = reduce ? 1 : 1600;
    const step = (t: number) => {
      if (!start) start = t + delay;
      const x = Math.min(1, Math.max(0, (t - start) / dur));
      const eased = 1 - Math.pow(2, -10 * x); // ease-out expo
      setShown((x >= 1 ? target : target * eased).toFixed(decimals) + m[2]);
      if (x < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  return (
    <span ref={ref} aria-label={value} className="font-display text-5xl leading-none tabular-nums text-gilt md:text-6xl">
      <span aria-hidden>{shown}</span>
    </span>
  );
}

export function Honours() {
  return (
    <div className="mt-14 space-y-16">
      <ul className="grid gap-px overflow-hidden rounded-[2px] border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
        {honours.map((h, i) => (
          <li
            key={h.text}
            className="spot flex flex-col justify-between gap-6 bg-bg p-7"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
            }}
          >
            <CountUp value={h.figure} delay={i * 120} />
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
              <p className="font-display text-xl leading-tight">{s.role}</p>
              <p className="font-mono text-xs text-muted">{s.date}</p>
              <p className="mt-2 leading-snug text-muted">{s.text}</p>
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
        <span className="block font-display text-2xl italic leading-snug md:text-[2rem]">“{cur.line}”</span>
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
      <button
        type="button"
        onClick={() => open(talk.id)}
        className="group mat flex flex-col justify-between gap-10 text-left transition-colors hover:border-accent"
      >
        <span className="eyebrow">Talk · {talk.venue}</span>
        <span className="font-display text-3xl italic leading-tight md:text-4xl">“{talk.title}”</span>
        <span className="link-quiet self-start font-sans text-xs uppercase tracking-[0.18em]">Open the codex →</span>
      </button>
      <div>
        <p className="eyebrow">A line from The Shack · {shack.length} pieces</p>
        <VerseLine />
        <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
          {shack.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => open(p.id)} className="link-quiet font-display text-lg italic">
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
  ];
  return (
    <ul className="mt-14 divide-y divide-rule border-y border-rule">
      {rows.map((r) => (
        <li key={r.k}>
          <a
            href={r.href}
            target={r.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="group grid grid-cols-[6rem_1fr_auto] items-baseline gap-4 py-6 transition-colors hover:text-accent md:grid-cols-[minmax(0,3fr)_minmax(0,8fr)_auto]"
          >
            <span className="eyebrow">{r.k}</span>
            <span className="break-all font-display text-2xl md:text-4xl">{r.v}</span>
            <span aria-hidden className="font-sans text-lg transition-transform group-hover:translate-x-1">→</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
