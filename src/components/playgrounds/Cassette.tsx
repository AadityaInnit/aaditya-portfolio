"use client";

import { useState } from "react";
import { music } from "@/content/profile";
import { Tilt } from "../fx/Tilt";

/**
 * A cassette for RageCon. Choosing a track winds the tape (the reels trade size as you move through the
 * tracklist) and spins the reels. It plays nothing itself; the buttons go to the real releases.
 */
export function Cassette({ compact = false }: { compact?: boolean }) {
  const [cur, setCur] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const n = music.tracks.length;
  const at = hover ?? cur ?? 0;
  const progress = at / (n - 1);
  const left = 34 - progress * 18, right = 16 + progress * 18; // tape pack radii
  const side = at < 7 ? "A" : "B";

  return (
    <div className={`grid items-center gap-8 ${compact ? "" : "md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"}`}>
      <Tilt className="mx-auto w-full max-w-[520px] rounded-[16px]">
      <div className="cassette" data-playing={cur !== null || hover !== null}>
        <svg viewBox="0 0 400 250" className="h-auto w-full" role="img" aria-label={`Cassette, side ${side}${cur !== null ? `, ${music.tracks[cur]}` : ""}`}>
          <rect x="4" y="4" width="392" height="242" rx="16" fill="var(--folder-graphite)" stroke="var(--rule)" strokeWidth="2" />
          <rect x="28" y="22" width="344" height="132" rx="8" fill="var(--mat)" />
          <rect x="28" y="22" width="344" height="30" rx="8" fill="var(--accent)" />
          <text x="44" y="43" fontFamily="var(--font-plex-mono)" fontSize="13" fill="#fff" letterSpacing="2">{music.alias.toUpperCase()} · SIDE {side}</text>
          <text x="44" y="76" fontFamily="var(--font-inter)" fontWeight="700" fontSize="17" fill="var(--ink)">{music.tracks[at]}</text>
          <text x="356" y="76" textAnchor="end" fontFamily="var(--font-plex-mono)" fontSize="11" fill="var(--muted)">{String(at + 1).padStart(2, "0")}/{n}</text>
          {/* window */}
          <rect x="110" y="92" width="180" height="52" rx="26" fill="var(--bg)" stroke="var(--rule)" />
          {/* tape packs */}
          <circle cx="150" cy="118" r={left} fill="#3a2a22" opacity="0.9" style={{ transition: "r 600ms var(--ease-out)" }} />
          <circle cx="250" cy="118" r={right} fill="#3a2a22" opacity="0.9" style={{ transition: "r 600ms var(--ease-out)" }} />
          {[150, 250].map((cx, i) => (
            <g key={cx} className={`reel ${i ? "fast" : ""}`}>
              <circle cx={cx} cy="118" r="13" fill="var(--mat)" stroke="var(--muted)" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <rect key={a} x={cx - 1.5} y="106" width="3" height="7" fill="var(--muted)" transform={`rotate(${a} ${cx} 118)`} />
              ))}
            </g>
          ))}
          <path d="M70 246 L100 190 H300 L330 246" fill="none" stroke="var(--rule)" strokeWidth="2" />
          {[130, 200, 270].map((x) => <circle key={x} cx={x} cy="222" r="6" fill="var(--bg)" />)}
        </svg>
      </div>
      </Tilt>
      <ol className="grid gap-x-8 sm:grid-cols-2" onPointerLeave={() => setHover(null)}>
        {music.tracks.map((t, i) => (
          <li key={t}>
            <button
              type="button"
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => setCur(cur === i ? null : i)}
              aria-pressed={cur === i}
              className="flex w-full items-baseline gap-3 border-b border-rule py-2.5 text-left"
            >
              <span className={`font-mono text-xs ${at === i ? "text-accent" : "text-muted"}`}>{i < 7 ? "A" : "B"}{(i % 7) + 1}</span>
              <span className={`font-medium tracking-[-0.01em] transition-colors ${at === i ? "text-accent" : ""}`}>{t}</span>
              <span aria-hidden className={`ml-auto flex h-3 items-end gap-[2px] ${cur === i || hover === i ? "opacity-100" : "opacity-0"}`}>
                {[0, 1, 2, 3].map((b) => <span key={b} className="eq-bar w-[3px] bg-accent" style={{ animationDelay: `${b * 120}ms` }} />)}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
