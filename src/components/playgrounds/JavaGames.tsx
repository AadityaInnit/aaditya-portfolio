"use client";

import { useState } from "react";
import { Btn, Frame, Stat } from "./Frame";

const rnd = (n: number) => Math.floor(Math.random() * n);

/* ------------------------------------------------------------------ Sorting Hat */

const HOUSES = {
  Gryffindor: { colour: "#a4302a", trait: "daring and nerve" },
  Ravenclaw: { colour: "#2b4f8a", trait: "wit and curiosity" },
  Hufflepuff: { colour: "#c79a2b", trait: "patience and loyalty" },
  Slytherin: { colour: "#2f6b45", trait: "ambition and cunning" },
} as const;
type House = keyof typeof HOUSES;

const QUESTIONS: { q: string; a: [string, House][] }[] = [
  { q: "A locked door in an empty corridor. You…", a: [["kick it open", "Gryffindor"], ["work out the lock", "Ravenclaw"], ["wait for a friend", "Hufflepuff"], ["find out who has the key", "Slytherin"]] },
  { q: "Pick a subject for a lifetime of study.", a: [["defence against anything", "Gryffindor"], ["the physics of everything", "Ravenclaw"], ["growing things", "Hufflepuff"], ["how power works", "Slytherin"]] },
  { q: "Your team loses. Afterwards you…", a: [["demand a rematch", "Gryffindor"], ["analyse the replay", "Ravenclaw"], ["buy everyone food", "Hufflepuff"], ["start planning the next win", "Slytherin"]] },
  { q: "The one thing you would hate to be called:", a: [["a coward", "Gryffindor"], ["ignorant", "Ravenclaw"], ["selfish", "Hufflepuff"], ["ordinary", "Slytherin"]] },
  { q: "Choose a sound for the night.", a: [["a storm", "Gryffindor"], ["a ticking clock", "Ravenclaw"], ["a crackling fire", "Hufflepuff"], ["the lake against the glass", "Slytherin"]] },
];

/** A five-question sorting quiz, after the Java Sorting Hat. */
export function SortingHat() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState<Record<House, number>>({ Gryffindor: 0, Ravenclaw: 0, Hufflepuff: 0, Slytherin: 0 });
  const done = step >= QUESTIONS.length;
  const winner = (Object.keys(score) as House[]).reduce((a, b) => (score[b] > score[a] ? b : a));
  const answer = (h: House) => { setScore((s) => ({ ...s, [h]: s[h] + 1 })); setStep((x) => x + 1); };
  const reset = () => { setStep(0); setScore({ Gryffindor: 0, Ravenclaw: 0, Hufflepuff: 0, Slytherin: 0 }); };

  return (
    <Frame title="The Sorting Hat" note="five questions, one house" controls={done ? <Btn onClick={reset}>Sort again</Btn> : undefined}
      readout={<Stat k="question" v={`${Math.min(step + 1, QUESTIONS.length)} / ${QUESTIONS.length}`} />}>
      <div className="min-h-[280px] p-6 md:p-8">
        {!done ? (
          <div key={step} className="rise">
            <p className="text-xl font-semibold tracking-[-0.02em]">{QUESTIONS[step].q}</p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {QUESTIONS[step].a.map(([text, h]) => (
                <button key={text} type="button" onClick={() => answer(h)} className="rounded-[4px] border border-rule px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent">
                  {text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rise flex flex-col items-center gap-4 py-6 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">The hat has decided</p>
            <p className="text-5xl font-extrabold tracking-[-0.04em]" style={{ color: HOUSES[winner].colour }}>{winner.toUpperCase()}</p>
            <p className="font-serif text-xl italic text-muted">for {HOUSES[winner].trait}</p>
            <div className="mt-2 flex gap-4 font-mono text-[11px] text-muted">
              {(Object.keys(score) as House[]).map((h) => <span key={h}>{h.slice(0, 3)} {score[h]}</span>)}
            </div>
          </div>
        )}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ Fruit Akinator */

type Node = { q: string; yes: Node | string; no: Node | string };
const TREE: Node = {
  q: "Is it usually eaten peeled?",
  yes: {
    q: "Is it yellow when ripe?",
    yes: { q: "Is it long and curved?", yes: "banana", no: { q: "Is it tropical, with a big flat stone?", yes: "mango", no: "pineapple" } },
    no: { q: "Is it a citrus fruit?", yes: { q: "Is it orange in colour?", yes: "orange", no: "lime" }, no: { q: "Is it full of red seeds?", yes: "pomegranate", no: "lychee" } },
  },
  no: {
    q: "Is it smaller than a grape?",
    yes: { q: "Is it blue?", yes: "blueberry", no: "cherry" },
    no: {
      q: "Does it grow in bunches?",
      yes: "grapes",
      no: { q: "Is it red on the outside?", yes: { q: "Does it have seeds on the outside?", yes: "strawberry", no: "apple" }, no: { q: "Is it green and huge, with red flesh?", yes: "watermelon", no: "guava" } },
    },
  },
};

/** Twenty questions for fruit, after the Java Fruit Akinator: a yes/no decision tree. */
export function FruitAkinator() {
  const [path, setPath] = useState<boolean[]>([]);
  let node: Node | string = TREE;
  for (const p of path) if (typeof node !== "string") node = p ? node.yes : node.no;
  const guess = typeof node === "string" ? node : null;
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const reset = () => { setPath([]); setVerdict(null); };

  return (
    <Frame title="Fruit Akinator" note="think of a fruit, answer honestly" controls={path.length ? <Btn onClick={reset}>Think of another</Btn> : undefined}
      readout={<Stat k="questions" v={path.length} />}>
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-6 p-6 text-center md:p-8">
        {!guess ? (
          <div key={path.length} className="rise space-y-6">
            <p className="text-2xl font-semibold tracking-[-0.02em]">{(node as Node).q}</p>
            <div className="flex justify-center gap-3">
              <Btn onClick={() => setPath((p) => [...p, true])}>Yes</Btn>
              <Btn onClick={() => setPath((p) => [...p, false])}>No</Btn>
            </div>
          </div>
        ) : (
          <div className="rise space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">I think it is…</p>
            <p className="text-5xl font-extrabold tracking-[-0.04em] text-accent">{guess}</p>
            {verdict === null ? (
              <div className="flex justify-center gap-3"><Btn onClick={() => setVerdict(true)}>Got it</Btn><Btn onClick={() => setVerdict(false)}>Nope</Btn></div>
            ) : (
              <p className="text-muted">{verdict ? "Elementary." : "The tree only knows fourteen fruits. Yours wins."}</p>
            )}
          </div>
        )}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ Tic-tac-toe */

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winnerOf = (b: (string | null)[]) => {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]]!, line: l };
  return b.every(Boolean) ? { who: "draw", line: [] as number[] } : null;
};
function minimax(b: (string | null)[], me: string): { score: number; move: number } {
  const w = winnerOf(b);
  if (w) return { score: w.who === "O" ? 1 : w.who === "X" ? -1 : 0, move: -1 };
  let best = { score: me === "O" ? -2 : 2, move: -1 };
  b.forEach((c, i) => {
    if (c) return;
    const nb = b.slice(); nb[i] = me;
    const s = minimax(nb, me === "O" ? "X" : "O").score;
    if (me === "O" ? s > best.score : s < best.score) best = { score: s, move: i };
  });
  return best;
}

/** Noughts and crosses against minimax (unbeatable) or a random mover. */
export function TicTacToe() {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [hard, setHard] = useState(true);
  const [tally, setTally] = useState({ you: 0, cpu: 0, draw: 0 });
  const result = winnerOf(board);

  const play = (i: number) => {
    if (board[i] || result) return;
    const b = board.slice(); b[i] = "X";
    if (!winnerOf(b)) {
      const free = b.map((c, k) => (c ? -1 : k)).filter((k) => k >= 0);
      const m = hard ? minimax(b, "O").move : free[rnd(free.length)];
      b[m] = "O";
    }
    const r = winnerOf(b);
    if (r) setTally((t) => ({ you: t.you + (r.who === "X" ? 1 : 0), cpu: t.cpu + (r.who === "O" ? 1 : 0), draw: t.draw + (r.who === "draw" ? 1 : 0) }));
    setBoard(b);
  };

  return (
    <Frame title="Tic-tac-toe" note={hard ? "minimax: it cannot lose" : "a random opponent"}
      controls={<><Btn onClick={() => setBoard(Array(9).fill(null))}>New game</Btn><Btn onClick={() => setHard((h) => !h)} active={hard}>{hard ? "Unbeatable" : "Easy"}</Btn></>}
      readout={<><Stat k="you" v={tally.you} /><Stat k="computer" v={tally.cpu} /><Stat k="draws" v={tally.draw} /></>}>
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 p-6">
        <div className="grid grid-cols-3 gap-2">
          {board.map((c, i) => (
            <button
              key={i}
              type="button"
              onClick={() => play(i)}
              aria-label={`Square ${i + 1}${c ? `, ${c}` : ""}`}
              className={`flex h-20 w-20 items-center justify-center rounded-[4px] border text-4xl font-bold transition-colors md:h-24 md:w-24 ${result?.line.includes(i) ? "border-accent bg-accent/15" : "border-rule hover:border-ink"}`}
            >
              {c && <span className={`rise ${c === "X" ? "text-ink" : "text-sea"}`}>{c === "X" ? "×" : "○"}</span>}
            </button>
          ))}
        </div>
        <p className="h-5 text-sm text-muted" aria-live="polite">
          {result ? (result.who === "draw" ? "A draw. As theory predicts." : result.who === "X" ? "You win." : "The computer wins.") : "You are ×."}
        </p>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ Hand cricket */

type Innings = "bat" | "bowl" | "over";

/**
 * Hand cricket, the playground game: both sides throw 1–6. Batting, you score your number unless the throws
 * match (out). Then you bowl and the computer chases your total.
 */
export function HandCricket() {
  const [phase, setPhase] = useState<Innings>("bat");
  const [you, setYou] = useState(0);
  const [cpu, setCpu] = useState(0);
  const [last, setLast] = useState<{ me: number; them: number; out: boolean } | null>(null);
  const [balls, setBalls] = useState(0);
  const target = you + 1;

  const throwHand = (n: number) => {
    if (phase === "over") return;
    const c = 1 + rnd(6), out = c === n;
    setLast({ me: n, them: c, out });
    setBalls((b) => b + 1);
    if (phase === "bat") {
      if (out) { setPhase("bowl"); setBalls(0); } else setYou((r) => r + n);
    } else {
      if (out) setPhase("over");
      else { const nc = cpu + c; setCpu(nc); if (nc >= target) setPhase("over"); }
    }
  };
  const reset = () => { setPhase("bat"); setYou(0); setCpu(0); setLast(null); setBalls(0); };
  const won = phase === "over" && cpu < target;
  const status =
    phase === "bat" ? (last?.out ? "" : "You are batting. Throw a number.")
    : phase === "bowl" ? `Out! The computer needs ${target - cpu} to win. You bowl now.`
    : won ? `You win by ${target - 1 - cpu} run${target - 1 - cpu === 1 ? "" : "s"}.` : "The computer chased it down.";

  return (
    <Frame title="Hand cricket" note="throw 1–6 · matching numbers is out" controls={phase === "over" ? <Btn onClick={reset}>New match</Btn> : undefined}
      readout={<><Stat k="you" v={you} /><Stat k="computer" v={phase === "bat" ? "yet to bat" : `${cpu}/${target}`} /><Stat k="balls" v={balls} /></>}>
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-6 p-6">
        <div className="flex items-center gap-8">
          {[{ label: "You", n: last?.me }, { label: "Computer", n: last?.them }].map((h) => (
            <div key={h.label} className="flex flex-col items-center gap-2">
              <span key={`${balls}-${h.label}`} className={`rise flex h-20 w-20 items-center justify-center rounded-full border-2 text-4xl font-bold ${last?.out ? "border-accent text-accent" : "border-rule"}`}>{h.n ?? "–"}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{h.label}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button key={n} type="button" disabled={phase === "over"} onClick={() => throwHand(n)} className="h-11 w-11 rounded-full border border-rule font-mono text-lg transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent disabled:opacity-30">
              {n}
            </button>
          ))}
        </div>
        <p className="h-5 text-center text-sm text-muted" aria-live="polite">{status}</p>
      </div>
    </Frame>
  );
}
