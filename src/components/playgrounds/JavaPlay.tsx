"use client";

import { useEffect, useRef, useState } from "react";
import { Btn, Frame, Stat, cssVar, fitCanvas } from "./Frame";

/** Buffon's needle: drop needles on ruled lines; π ≈ 2·ℓ·n / (t·hits) with needle length ℓ = line spacing t. */
export function BuffonPlay() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(true);
  const [stats, setStats] = useState({ n: 0, hits: 0 });
  const st = useRef({ n: 0, hits: 0, needles: [] as [number, number, number, number, boolean][], clear: false });

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const loop = () => {
      const { ctx, w, h } = fitCanvas(ref.current!);
      const t = 46, l = t, s = st.current;
      if (s.clear) { s.n = 0; s.hits = 0; s.needles = []; s.clear = false; }
      for (let k = 0; k < 4; k++) {
        const x = Math.random() * w, y = Math.random() * h, a = Math.random() * Math.PI;
        const dy = (Math.sin(a) * l) / 2, dx = (Math.cos(a) * l) / 2;
        const hit = Math.floor((y - dy) / t) !== Math.floor((y + dy) / t);
        s.n++; if (hit) s.hits++;
        s.needles.push([x - dx, y - dy, x + dx, y + dy, hit]); if (s.needles.length > 260) s.needles.shift();
      }
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = cssVar("--rule"); ctx.lineWidth = 1;
      for (let y = 0; y < h; y += t) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      const sea = cssVar("--sea"), acc = cssVar("--accent");
      for (const [x1, y1, x2, y2, hit] of s.needles) { ctx.strokeStyle = hit ? acc : sea; ctx.globalAlpha = hit ? 0.9 : 0.35; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      setStats({ n: s.n, hits: s.hits });
      if (s.n < 20000) raf = requestAnimationFrame(loop); else setRunning(false);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const est = stats.hits ? (2 * stats.n) / stats.hits : 0;
  return (
    <Frame
      title="Buffon's needle"
      note="re-run in the browser from the Java program's idea"
      controls={<>
        <Btn onClick={() => setRunning((r) => !r)} active={running}>{running ? "Pause" : "Drop"}</Btn>
        <Btn onClick={() => { st.current.clear = true; setRunning(true); }}>Restart</Btn>
      </>}
      readout={<><Stat k="needles" v={stats.n.toLocaleString("en-US")} /><Stat k="crossings" v={stats.hits.toLocaleString("en-US")} /><Stat k="π ≈" v={est ? est.toFixed(5) : "–"} /><Stat k="error" v={est ? `${(((est - Math.PI) / Math.PI) * 100).toFixed(2)}%` : "–"} /></>}
    >
      <canvas ref={ref} className="block h-[260px] w-full" role="img" aria-label="Needles dropped on ruled lines" />
    </Frame>
  );
}

/** The Monty Hall problem: play a round, or let the computer play a thousand with each strategy. */
export function MontyPlay() {
  const [car, setCar] = useState(() => (Math.random() * 3) | 0);
  const [pick, setPick] = useState<number | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const [final, setFinal] = useState<number | null>(null);
  const [tally, setTally] = useState({ stay: [0, 0], swap: [0, 0] }); // [wins, plays]

  const choose = (d: number) => {
    if (final !== null) return;
    if (pick === null) {
      setPick(d);
      const goats = [0, 1, 2].filter((x) => x !== d && x !== car);
      setOpened(goats[rnd(goats.length)]);
    } else if (d !== opened) {
      setFinal(d);
      const key = d === pick ? "stay" : "swap";
      setTally((t) => ({ ...t, [key]: [t[key][0] + (d === car ? 1 : 0), t[key][1] + 1] }));
    }
  };
  const again = () => { setCar(rnd(3)); setPick(null); setOpened(null); setFinal(null); };
  const simulate = () => {
    const t = { stay: [...tally.stay], swap: [...tally.swap] };
    for (let i = 0; i < 1000; i++) {
      const c = (Math.random() * 3) | 0, p = (Math.random() * 3) | 0;
      t.stay[0] += p === c ? 1 : 0; t.stay[1]++;
      t.swap[0] += p !== c ? 1 : 0; t.swap[1]++;
    }
    setTally(t);
  };
  const rate = (x: number[]) => (x[1] ? `${((x[0] / x[1]) * 100).toFixed(1)}%` : "–");
  const msg = pick === null ? "Pick a door." : final === null ? `The host opens door ${opened! + 1}: a goat. Stay with ${pick + 1}, or switch?` : final === car ? "You win the car." : "A goat. The car was behind door " + (car + 1) + ".";

  return (
    <Frame
      title="Monty Hall"
      note="three doors, one car, a host who knows"
      controls={<>{final !== null && <Btn onClick={again}>Play again</Btn>}<Btn onClick={simulate}>Simulate 1,000 of each</Btn></>}
      readout={<><Stat k="stay wins" v={`${rate(tally.stay)} of ${tally.stay[1]}`} /><Stat k="switch wins" v={`${rate(tally.swap)} of ${tally.swap[1]}`} /></>}
    >
      <div className="p-6 md:p-8">
        <div className="grid grid-cols-3 gap-4 [perspective:900px]">
          {[0, 1, 2].map((d) => {
            const open = d === opened || final !== null;
            return (
              <button
                key={d}
                type="button"
                onClick={() => choose(d)}
                disabled={final !== null || d === opened}
                className={`relative h-40 rounded-[4px] border bg-bg transition-colors md:h-48 ${pick === d || final === d ? "border-accent" : "border-rule hover:border-ink"}`}
                aria-label={`Door ${d + 1}`}
              >
                <span className="absolute inset-0 flex items-center justify-center text-4xl">{open ? (d === car ? "🚗" : "🐐") : ""}</span>
                <span
                  className="absolute inset-0 flex origin-left items-center justify-center rounded-[4px] bg-[color-mix(in_oklab,var(--folder-sand)_80%,black)] font-mono text-2xl text-white transition-transform duration-700"
                  style={{ transform: open ? "rotateY(-105deg)" : "none" }}
                >
                  {d + 1}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-5 text-sm text-muted" aria-live="polite">{msg}</p>
      </div>
    </Frame>
  );
}

const rnd = (n: number) => Math.floor(Math.random() * n);
