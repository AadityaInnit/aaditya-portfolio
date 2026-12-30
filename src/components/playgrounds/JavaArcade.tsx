"use client";

import { useState } from "react";
import { FruitAkinator, HandCricket, SortingHat, TicTacToe } from "./JavaGames";
import { BuffonPlay, MontyPlay } from "./JavaPlay";

const GAMES = [
  { id: "buffon", label: "Buffon's needle", C: BuffonPlay },
  { id: "monty", label: "Monty Hall", C: MontyPlay },
  { id: "hat", label: "Sorting Hat", C: SortingHat },
  { id: "fruit", label: "Fruit Akinator", C: FruitAkinator },
  { id: "ttt", label: "Tic-tac-toe", C: TicTacToe },
  { id: "cricket", label: "Hand cricket", C: HandCricket },
] as const;

/** Six of the school Java programs, re-run in the browser behind a row of tabs. */
export function JavaArcade() {
  const [cur, setCur] = useState<(typeof GAMES)[number]["id"]>("buffon");
  const game = GAMES.find((g) => g.id === cur)!;
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Java programs" className="flex flex-wrap gap-2">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={cur === g.id}
            onClick={() => setCur(g.id)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${cur === g.id ? "border-ink bg-ink text-bg" : "border-rule text-muted hover:border-accent hover:text-accent"}`}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div key={cur} role="tabpanel" className="rise" style={{ "--delay": "0ms", animationDuration: "600ms" } as React.CSSProperties}>
        <game.C />
      </div>
    </div>
  );
}
