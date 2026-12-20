"use client";

import { useEffect, useRef } from "react";
import { allPieces, otherWriting, SHACK_URL, shack, shackForeword, talk, type Piece } from "@/content/writing";
import { useWriting } from "./WritingContext";

const groups: { label: string; pieces: Piece[] }[] = [
  { label: "The talk", pieces: [talk] },
  { label: "The Shack", pieces: shackForeword ? [shackForeword, ...shack] : shack },
  { label: "Elsewhere", pieces: otherWriting },
];

export function WritingDrawer() {
  const { isOpen, close, activeId, select } = useWriting();
  const ref = useRef<HTMLDialogElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const pool = shackForeword ? [shackForeword, ...allPieces] : allPieces;
  const active = pool.find((p) => p.id === activeId) ?? shack[0] ?? talk;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  useEffect(() => {
    paneRef.current?.scrollTo({ top: 0 });
  }, [active.id]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="writing-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) close(); // click on the backdrop
      }}
      className="writing-drawer m-0 ml-auto h-dvh max-h-dvh w-full max-w-[1120px] overflow-hidden border-l border-rule bg-bg p-0 text-ink backdrop:bg-black/55 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-rule px-5 py-4 md:px-8">
          <div>
            <p className="eyebrow">The Shack · talks · articles</p>
            <h2 id="writing-title" className="text-2xl md:text-3xl">Writing &amp; essays</h2>
          </div>
          <button onClick={close} className="font-sans text-sm text-muted hover:text-accent" aria-label="Close the writing drawer">
            Close <span aria-hidden>✕</span>
          </button>
        </header>

        {/* Mobile index */}
        <div className="border-b border-rule px-5 py-3 md:hidden">
          <label className="eyebrow mb-1 block" htmlFor="piece-select">Piece</label>
          <select
            id="piece-select"
            value={active.id}
            onChange={(e) => select(e.target.value)}
            className="w-full border border-rule bg-surface px-2 py-2 font-sans text-sm text-ink"
          >
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.pieces.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(240px,320px)_1fr]">
          <nav aria-label="Index of writing" className="hidden min-h-0 overflow-y-auto border-r border-rule px-6 py-6 md:block">
            {groups.map((g) => (
              <div key={g.label} className="mb-7">
                <p className="eyebrow mb-2">{g.label}</p>
                <ol className="space-y-0.5">
                  {g.pieces.map((p) => (
                    <li key={p.id}>
                      <button
                        onClick={() => select(p.id)}
                        aria-current={p.id === active.id ? "true" : undefined}
                        className={`group w-full py-1 text-left leading-snug transition-colors ${
                          p.id === active.id ? "text-accent" : "text-ink/85 hover:text-accent"
                        }`}
                      >
                        <span className="font-display text-[1.08rem]">{p.title}</span>
                        <span className="block font-sans text-[0.68rem] uppercase tracking-[0.16em] text-muted">{p.kind}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </nav>

          <div ref={paneRef} className="min-h-0 overflow-y-auto px-5 py-8 md:px-14 md:py-12">
            <article className="mx-auto max-w-[38rem]" aria-live="polite">
              <p className="eyebrow">
                {active.kind} · {active.venue}
                {active.date ? ` · ${active.date}` : ""}
              </p>
              <h3 className="mt-2 text-4xl leading-tight md:text-5xl">{active.title}</h3>
              {active.note && <p className="mt-3 font-serif italic text-muted">{active.note}</p>}
              {active.alsoIn && <p className="mt-2 font-sans text-sm text-muted">Also published in {active.alsoIn}.</p>}

              <div className="mt-8 h-px w-16 bg-accent" aria-hidden />

              {active.excerpt?.length ? (
                active.form === "verse" ? (
                  <div className="mt-8 space-y-1 font-serif text-[1.15rem] leading-relaxed">
                    {active.excerpt.map((line, i) => <p key={i}>{line}</p>)}
                    <p className="pt-3 text-muted" aria-hidden>⁂</p>
                  </div>
                ) : (
                  <div className="mt-8 space-y-5 font-serif text-[1.15rem] leading-relaxed">
                    {active.excerpt.map((para, i) => <p key={i} className={i === 0 ? "dropcap" : undefined}>{para}</p>)}
                  </div>
                )
              ) : (
                <p className="mt-8 font-serif text-muted">
                  {active.id === "tedx"
                    ? "Delivered as a TEDxYouth talk. A transcript is not reproduced here."
                    : `Published in ${active.venue}. The text is not reproduced here.`}
                </p>
              )}

              {active.collection === "shack" && (
                <p className="mt-10 font-sans text-sm">
                  <a href={SHACK_URL} target="_blank" rel="noopener noreferrer" className="link-quiet">
                    Read the full piece in The Shack ↗
                  </a>
                  <span className="mt-1 block text-xs text-muted">An excerpt, reproduced verbatim from the author’s site.</span>
                </p>
              )}

            </article>
          </div>
        </div>
      </div>
    </dialog>
  );
}
