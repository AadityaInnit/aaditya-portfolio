"use client";

import { useEffect, useRef, useState } from "react";
import { Frame, Slider, Stat, cssVar, fitCanvas } from "./Frame";

/**
 * Success probability of Grover search versus iteration count, ideal and under a global depolarising channel
 * applied once per iteration: P_k = (1−p)^k · sin²((2k+1)θ) + (1 − (1−p)^k)/N, with sin θ = 1/√N.
 */
export function GroverNoisePlay() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [qubits, setQubits] = useState(4);
  const [p, setP] = useState(0.05);
  const [hover, setHover] = useState<number | null>(null);
  const N = 2 ** qubits;
  const theta = Math.asin(1 / Math.sqrt(N));
  const K = Math.max(8, Math.ceil((Math.PI / 2) / theta) + 2);
  const ideal = (k: number) => Math.sin((2 * k + 1) * theta) ** 2;
  const noisy = (k: number) => (1 - p) ** k * ideal(k) + (1 - (1 - p) ** k) / N;
  const kOpt = Math.floor(Math.PI / (4 * theta));
  let kBest = 0;
  for (let k = 0; k <= K; k++) if (noisy(k) > noisy(kBest)) kBest = k;

  useEffect(() => {
    const draw = () => {
      const { ctx, w, h } = fitCanvas(ref.current!);
      const L = 44, R = w - 16, T = 16, B = h - 30;
      const X = (k: number) => L + (k / K) * (R - L), Y = (v: number) => B - v * (B - T);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = cssVar("--rule"); ctx.fillStyle = cssVar("--muted"); ctx.font = "11px ui-monospace, monospace";
      for (const v of [0, 0.25, 0.5, 0.75, 1]) { ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(R, Y(v)); ctx.stroke(); ctx.fillText(v.toFixed(2), 6, Y(v) + 4); }
      for (let k = 0; k <= K; k += Math.ceil(K / 12)) ctx.fillText(String(k), X(k) - 3, h - 10);
      const curve = (f: (k: number) => number, color: string, width: number, dash: number[]) => {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const k = (i / 200) * K; const y = Y(f(k)); if (i) ctx.lineTo(X(k), y); else ctx.moveTo(X(k), y); }
        ctx.stroke(); ctx.setLineDash([]);
      };
      curve(ideal, cssVar("--muted"), 1.2, [4, 5]);
      curve(noisy, cssVar("--accent"), 2.2, []);
      ctx.fillStyle = cssVar("--accent");
      for (let k = 0; k <= K; k++) { ctx.beginPath(); ctx.arc(X(k), Y(noisy(k)), k === hover ? 5 : 3, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = cssVar("--sea"); ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(X(kBest), T); ctx.lineTo(X(kBest), B); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = cssVar("--sea"); ctx.fillText("best k", X(kBest) + 5, T + 10);
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  });

  return (
    <Frame
      title="Grover under noise"
      note="analytic, global depolarising channel per iteration"
      controls={<>
        <Slider label="Qubits" value={qubits} min={2} max={8} step={1} onChange={setQubits} />
        <Slider label="Noise p" value={p} min={0} max={0.3} step={0.005} onChange={setP} fmt={(v) => v.toFixed(3)} />
      </>}
      readout={<>
        <Stat k="N" v={N} />
        <Stat k="ideal k*" v={kOpt} />
        <Stat k="best k (noisy)" v={kBest} />
        <Stat k="P at best" v={noisy(kBest).toFixed(3)} />
        {hover !== null && <Stat k={`P(k=${hover})`} v={noisy(hover).toFixed(3)} />}
      </>}
    >
      <canvas
        ref={ref}
        className="block h-[300px] w-full"
        role="img"
        aria-label="Success probability against Grover iterations, ideal and noisy"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHover(Math.max(0, Math.min(K, Math.round(((e.clientX - r.left - 44) / (r.width - 60)) * K))));
        }}
        onPointerLeave={() => setHover(null)}
      />
      <p className="pointer-events-none absolute left-14 top-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        <span className="text-accent">━</span> noisy &nbsp; <span>┅</span> ideal
      </p>
    </Frame>
  );
}
