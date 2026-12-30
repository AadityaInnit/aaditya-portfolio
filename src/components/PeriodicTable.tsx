"use client";

import { useState } from "react";
import { instruments } from "@/content/profile";

const TONES = ["var(--folder-slate)", "var(--folder-teal)", "var(--folder-sand)", "var(--folder-graphite)"];

/** Toolkit as a periodic table: one element per tool, grouped by family. Hover a family to isolate it. */
export function PeriodicTable() {
  const families = Object.entries(instruments);
  const elements = families.flatMap(([fam, tools], fi) => tools.map((t) => ({ fam, fi, name: t })));
  const [filter, setFilter] = useState<string | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const cur = active !== null ? elements[active] : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" onPointerLeave={() => setFilter(null)}>
        {families.map(([fam], fi) => (
          <button
            key={fam}
            type="button"
            onPointerEnter={() => setFilter(fam)}
            onFocus={() => setFilter(fam)}
            onBlur={() => setFilter(null)}
            onClick={() => setFilter(filter === fam ? null : fam)}
            className="flex items-center gap-2 rounded-full border border-rule px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] hover:border-ink"
          >
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: TONES[fi] }} /> {fam}
          </button>
        ))}
      </div>
      <ol className="ptable grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-9" data-filter={filter ?? undefined} onPointerLeave={() => setActive(null)}>
        {elements.map((e, i) => (
          <li key={e.name}>
            <button
              type="button"
              className="element relative flex aspect-square w-full flex-col justify-between rounded-[3px] border border-transparent p-2 text-left text-white"
              style={{ background: `color-mix(in oklab, ${TONES[e.fi]} 88%, black)` }}
              data-match={filter === e.fam}
              data-active={active === i}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-label={`${e.name}, ${e.fam}`}
            >
              <span className="font-mono text-[10px] opacity-75">{i + 1}</span>
              <span className="text-xl font-bold leading-none tracking-[-0.03em] md:text-2xl">{symbol(e.name)}</span>
              <span className="truncate text-[10px] leading-tight opacity-85">{e.name}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="h-5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted" aria-live="polite">
        {cur ? <>Element <span className="text-accent">{(active ?? 0) + 1}</span> · {cur.name} · {cur.fam}</> : `${elements.length} elements in ${families.length} families`}
      </p>
    </div>
  );
}

function symbol(name: string) {
  const clean = name.replace(/[^A-Za-z+0-9 ]/g, "");
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0].toLowerCase());
  const w = words[0] ?? name;
  return w.length <= 2 ? w : w[0].toUpperCase() + w.slice(1, 2).toLowerCase();
}
