"use client";

import { distinctions, education, experience, honours, instruments, person, service } from "@/content/profile";
import { SHACK_URL, shack, shackForeword, talk } from "@/content/writing";
import { useWriting } from "./writing/WritingContext";

/* ------------------------------------------------------------------ Curriculum */

export function Curriculum() {
  return (
    <div className="mt-14 grid gap-14 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
      <p className="eyebrow md:pt-2">Studia</p>
      <ol className="space-y-8">
        {education.map((e) => (
          <li key={e.degree} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-8">
            <div>
              <p className="font-display text-2xl leading-tight md:text-3xl">{e.degree}</p>
              <p className="mt-1 text-muted">
                {e.school}
                {"extra" in e && e.extra ? ` · ${e.extra}` : ""}
              </p>
            </div>
            <p className="font-mono text-xs text-muted sm:pt-2">expected {e.year}</p>
          </li>
        ))}
      </ol>

      <p className="eyebrow md:pt-2">Labores</p>
      <ol className="space-y-10">
        {experience.map((x) => (
          <li key={x.role} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-8">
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
          </li>
        ))}
      </ol>

      <p className="eyebrow md:pt-2">Instrumenta</p>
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

export function Honours() {
  return (
    <div className="mt-14 space-y-16">
      <ul className="grid gap-px overflow-hidden rounded-[2px] border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
        {honours.map((h) => (
          <li key={h.text} className="flex flex-col justify-between gap-6 bg-bg p-7">
            <span className="font-display text-5xl leading-none tabular-nums text-gilt md:text-6xl">{h.figure}</span>
            <span className="text-[1.02rem] leading-snug text-muted">{h.text}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
        <p className="eyebrow md:pt-1">Et alia</p>
        <ul className="columns-1 gap-10 sm:columns-2">
          {distinctions.map((d) => (
            <li key={d} className="mb-3 break-inside-avoid border-l border-rule pl-4 leading-snug">{d}</li>
          ))}
        </ul>
        <p className="eyebrow md:pt-1">Officia</p>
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

export function Scripta() {
  const { open } = useWriting();
  return (
    <div className="mt-14 grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <button
        type="button"
        onClick={() => open(talk.id)}
        className="group mat flex flex-col justify-between gap-10 text-left transition-colors hover:border-accent"
      >
        <span className="eyebrow">Oratio · {talk.venue}</span>
        <span className="font-display text-3xl italic leading-tight md:text-4xl">“{talk.title}”</span>
        <span className="link-quiet self-start font-sans text-xs uppercase tracking-[0.18em]">Open the codex →</span>
      </button>
      <div>
        <p className="eyebrow">The Shack · {shack.length} pieces</p>
        {shackForeword?.excerpt && (
          <blockquote className="mt-4 border-l-2 border-accent pl-5 font-display text-xl italic leading-snug text-muted md:text-2xl">
            {shackForeword.excerpt.join(" ").split(/(?<=[.!?])\s/).slice(0, 2).join(" ")}
          </blockquote>
        )}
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
