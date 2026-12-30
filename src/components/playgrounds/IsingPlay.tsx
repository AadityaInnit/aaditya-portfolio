"use client";

import { useEffect, useRef, useState } from "react";
import { Btn, Frame, Slider, Stat, cssVar, fitCanvas } from "./Frame";

const TC = 2 / Math.log(1 + Math.SQRT2);
const W = 120, H = 72;

/** 2D Ising model, Metropolis dynamics, with a temperature slider and a live magnetisation trace. */
export function IsingPlay() {
  const ref = useRef<HTMLCanvasElement>(null);
  const traceRef = useRef<HTMLCanvasElement>(null);
  const [T, setT] = useState(2.0);
  const Tref = useRef(T);
  const spins = useRef<Int8Array>(new Int8Array(W * H).fill(1));
  const [m, setM] = useState(0);
  const [e, setE] = useState(0);
  useEffect(() => { Tref.current = T; }, [T]);

  useEffect(() => {
    const c = ref.current!, tc = traceRef.current!;
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const octx = off.getContext("2d")!;
    const img = octx.createImageData(W, H);
    const trace: number[] = [];
    let raf = 0, frame = 0;
    const s = spins.current;
    randomise(s);
    const loop = () => {
      const t = Tref.current;
      for (let k = 0; k < W * H; k++) {
        const i = (Math.random() * W * H) | 0, x = i % W, y = (i / W) | 0;
        const nb = s[y * W + ((x + 1) % W)] + s[y * W + ((x - 1 + W) % W)] + s[((y + 1) % H) * W + x] + s[((y - 1 + H) % H) * W + x];
        const dE = 2 * s[i] * nb;
        if (dE <= 0 || Math.random() < Math.exp(-dE / t)) s[i] = -s[i];
      }
      const ink = hex(cssVar("--ink")), accent = hex(cssVar("--accent"));
      let mag = 0, en = 0;
      for (let i = 0; i < W * H; i++) {
        const up = s[i] > 0, o = i * 4, col = up ? ink : accent;
        mag += s[i];
        const x = i % W, y = (i / W) | 0;
        en -= s[i] * (s[y * W + ((x + 1) % W)] + s[((y + 1) % H) * W + x]);
        img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = up ? 230 : 120;
      }
      octx.putImageData(img, 0, 0);
      const { ctx, w, h } = fitCanvas(c);
      ctx.clearRect(0, 0, w, h); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 0, 0, w, h);
      mag /= W * H; trace.push(mag); if (trace.length > 240) trace.shift();
      const tr = fitCanvas(tc);
      tr.ctx.clearRect(0, 0, tr.w, tr.h);
      tr.ctx.strokeStyle = cssVar("--rule"); tr.ctx.beginPath(); tr.ctx.moveTo(0, tr.h / 2); tr.ctx.lineTo(tr.w, tr.h / 2); tr.ctx.stroke();
      tr.ctx.strokeStyle = cssVar("--sea"); tr.ctx.lineWidth = 1.5; tr.ctx.beginPath();
      trace.forEach((v, i) => { const x = (i / 239) * tr.w, y = tr.h / 2 - v * (tr.h / 2 - 4); if (i) tr.ctx.lineTo(x, y); else tr.ctx.moveTo(x, y); });
      tr.ctx.stroke();
      if (++frame % 8 === 0) { setM(mag); setE(en / (W * H)); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const phase = T < TC * 0.97 ? "ordered" : T > TC * 1.03 ? "disordered" : "critical";
  return (
    <Frame
      title="2D Ising model"
      note="Metropolis Monte Carlo, J = 1, periodic boundaries"
      controls={<>
        <Slider label="T" value={T} min={0.5} max={4.5} step={0.01} onChange={setT} fmt={(v) => v.toFixed(2)} />
        <Btn onClick={() => setT(TC)}>Jump to T_c</Btn>
        <Btn onClick={() => randomise(spins.current)}>Randomise</Btn>
        <Btn onClick={() => spins.current.fill(1)}>All up</Btn>
      </>}
      readout={<><Stat k="T/Tc" v={(T / TC).toFixed(2)} /><Stat k="⟨m⟩" v={m.toFixed(2)} /><Stat k="E/N" v={e.toFixed(2)} /><Stat k="phase" v={phase} /></>}
    >
      <canvas ref={ref} className="block aspect-[5/3] w-full" style={{ imageRendering: "pixelated" }} aria-label="Ising lattice simulation" role="img" />
      <canvas ref={traceRef} className="absolute bottom-3 right-3 h-14 w-48 rounded-[3px] bg-bg/80 backdrop-blur" aria-hidden />
    </Frame>
  );
}

function hex(v: string) {
  const h = v.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function randomise(s: Int8Array) {
  for (let i = 0; i < s.length; i++) s[i] = Math.random() < 0.5 ? 1 : -1;
}
