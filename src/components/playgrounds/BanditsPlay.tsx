"use client";

import { useState } from "react";
import { Btn, Frame, Stat } from "./Frame";

const ARMS = 5;

type Agent = { pulls: number[]; wins: number[]; total: number; t: number };
const newRates = () => Array.from({ length: ARMS }, () => Math.round((0.15 + Math.random() * 0.7) * 100) / 100);
const fresh = (): Agent => ({ pulls: Array(ARMS).fill(0), wins: Array(ARMS).fill(0), total: 0, t: 0 });

function pick(kind: "eps" | "ucb", a: Agent) {
  if (kind === "eps") {
    if (Math.random() < 0.1 || a.t < ARMS) return a.t < ARMS ? a.t : (Math.random() * ARMS) | 0;
    let best = 0;
    for (let i = 1; i < ARMS; i++) if (a.wins[i] / a.pulls[i] > a.wins[best] / a.pulls[best]) best = i;
    return best;
  }
  if (a.t < ARMS) return a.t;
  let best = 0, bv = -1;
  for (let i = 0; i < ARMS; i++) {
    const v = a.wins[i] / a.pulls[i] + Math.sqrt((2 * Math.log(a.t)) / a.pulls[i]);
    if (v > bv) { bv = v; best = i; }
  }
  return best;
}
function step(a: Agent, arm: number, p: number[]): Agent {
  const win = Math.random() < p[arm] ? 1 : 0;
  const pulls = a.pulls.slice(), wins = a.wins.slice();
  pulls[arm]++; wins[arm] += win;
  return { pulls, wins, total: a.total + win, t: a.t + 1 };
}

/**
 * A five-armed Bernoulli bandit. You pull arms by hand while ε-greedy (ε = 0.1) and UCB1 each make the same
 * number of pulls on the same hidden payout rates; the rates are revealed at the end.
 */
export function BanditsPlay() {
  const [seed, setSeed] = useState(0);
  const [probs, setProbs] = useState(newRates);
  const [you, setYou] = useState(fresh);
  const [eps, setEps] = useState(fresh);
  const [ucb, setUcb] = useState(fresh);
  const [flash, setFlash] = useState<{ arm: number; win: boolean } | null>(null);
  const reveal = you.t >= 30;
  const best = Math.max(...probs);

  const pull = (arm: number) => {
    if (reveal) return;
    const next = step(you, arm, probs);
    setFlash({ arm, win: next.total > you.total });
    setYou(next);
    setEps((a) => step(a, pick("eps", a), probs));
    setUcb((a) => step(a, pick("ucb", a), probs));
  };
  const autoRun = () => {
    let e = eps, u = ucb;
    for (let i = 0; i < 500; i++) { e = step(e, pick("eps", e), probs); u = step(u, pick("ucb", u), probs); }
    setEps(e); setUcb(u);
  };
  const reset = () => { setSeed((s) => s + 1); setProbs(newRates()); setYou(fresh()); setEps(fresh()); setUcb(fresh()); setFlash(null); };
  const regret = (a: Agent) => (a.t * best - a.total).toFixed(1);

  return (
    <Frame
      title="Multi-armed bandit"
      note="Bernoulli arms, hidden rates, 30 hand pulls"
      controls={<>
        <Btn onClick={reset}>New machine</Btn>
        {reveal && <Btn onClick={autoRun}>Let the agents pull 500 more</Btn>}
      </>}
      readout={<>
        <Stat k="You" v={`${you.total}/${you.t}`} />
        <Stat k="ε-greedy" v={`${eps.total}/${eps.t}`} />
        <Stat k="UCB1" v={`${ucb.total}/${ucb.t}`} />
        {reveal && <Stat k="regret ε / UCB" v={`${regret(eps)} / ${regret(ucb)}`} />}
      </>}
    >
      <div className="grid grid-cols-5 gap-3 p-5 md:gap-5 md:p-8">
        {probs.map((pr, i) => {
          const est = you.pulls[i] ? you.wins[i] / you.pulls[i] : null;
          const hit = flash?.arm === i;
          return (
            <button
              key={`${seed}-${i}`}
              type="button"
              onClick={() => pull(i)}
              disabled={reveal}
              className={`group relative flex flex-col items-center gap-3 rounded-[4px] border p-3 transition-all duration-300 md:p-4 ${hit ? (flash!.win ? "border-sea" : "border-accent") : "border-rule"} ${reveal ? "cursor-default" : "hover:-translate-y-1 hover:border-ink"}`}
              aria-label={`Pull arm ${i + 1}`}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Arm {i + 1}</span>
              <span className="relative flex h-28 w-full items-end overflow-hidden rounded-[3px] bg-bg md:h-36">
                <span className="w-full bg-sea/70 transition-[height] duration-500" style={{ height: `${(est ?? 0) * 100}%` }} />
                {reveal && <span className="absolute inset-x-0 h-0.5 bg-accent" style={{ bottom: `${pr * 100}%` }} />}
                <span key={you.t} className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${hit ? "rise" : "opacity-0"}`}>
                  {hit ? (flash!.win ? "+1" : "0") : ""}
                </span>
              </span>
              <span className="figure-mono text-sm tabular-nums">{est === null ? "–" : est.toFixed(2)}</span>
              <span className="font-mono text-[10px] text-muted">{you.pulls[i]} pulls</span>
              {reveal && <span className="font-mono text-[10px] text-accent">true {pr.toFixed(2)}</span>}
            </button>
          );
        })}
      </div>
      <p className="px-5 pb-4 text-sm text-muted md:px-8">
        {reveal
          ? "Rates revealed (orange line). Did you explore enough, or lock in too early?"
          : `Explore or exploit: ${30 - you.t} pulls left. The bar is your running estimate of each arm's payout rate.`}
      </p>
    </Frame>
  );
}
