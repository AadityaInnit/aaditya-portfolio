"use client";

import { useEffect, useRef, useState } from "react";
import { Btn, Frame, Slider, Stat, cssVar, fitCanvas } from "./Frame";

type Emitter = { lambda: number; on: boolean; hist: number[] };
const LMIN = 520, LMAX = 720;
const newEmitters = (): Emitter[] => [560, 610, 660].map((l) => ({ lambda: l + (Math.random() - 0.5) * 20, on: true, hist: [] }));

/**
 * How a spectral kymograph is read, with synthetic emitters: each one's peak wavelength random-walks (spectral
 * diffusion) and it blinks on and off. Every frame adds one spectrum column per emitter; the label at the end
 * applies a simple stability rule (standard deviation of the peak while on). No lab data is shown.
 */
export function KymoPlay() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [diff, setDiff] = useState(0.8);
  const [blink, setBlink] = useState(0.03);
  const p = useRef({ diff, blink });
  const em = useRef<Emitter[]>(newEmitters());
  const cols = useRef<number[][]>([[], [], []]);
  const [labels, setLabels] = useState<{ sd: number; stable: boolean }[]>([]);
  useEffect(() => { p.current = { diff, blink }; }, [diff, blink]);

  useEffect(() => {
    let raf = 0, frame = 0;
    const loop = () => {
      const { diff, blink } = p.current;
      for (let i = 0; i < 3; i++) {
        const e = em.current[i];
        if (Math.random() < blink) e.on = !e.on;
        e.lambda = Math.max(LMIN + 15, Math.min(LMAX - 15, e.lambda + (Math.random() - 0.5) * 2 * diff));
        if (e.on) { e.hist.push(e.lambda); if (e.hist.length > 300) e.hist.shift(); }
        cols.current[i].push(e.on ? e.lambda : NaN); if (cols.current[i].length > 260) cols.current[i].shift();
      }
      const { ctx, w, h } = fitCanvas(ref.current!);
      ctx.clearRect(0, 0, w, h);
      const band = h / 3, ink = cssVar("--ink"), acc = cssVar("--accent"), muted = cssVar("--muted");
      ctx.font = "10px ui-monospace, monospace";
      for (let i = 0; i < 3; i++) {
        const top = i * band, Y = (l: number) => top + 8 + ((LMAX - l) / (LMAX - LMIN)) * (band - 16);
        ctx.strokeStyle = cssVar("--rule"); ctx.strokeRect(70.5, top + 4.5, w - 80, band - 9);
        ctx.fillStyle = muted; ctx.fillText(`E${i + 1}`, 12, top + band / 2); ctx.fillText(`${LMAX}`, 40, top + 14); ctx.fillText(`${LMIN}`, 40, top + band - 8);
        const c = cols.current[i], cw = (w - 82) / 260;
        c.forEach((l, k) => {
          if (Number.isNaN(l)) return;
          const g = ctx.createLinearGradient(0, Y(l) - 10, 0, Y(l) + 10);
          g.addColorStop(0, "transparent"); g.addColorStop(0.5, k === c.length - 1 ? acc : ink); g.addColorStop(1, "transparent");
          ctx.fillStyle = g; ctx.globalAlpha = 0.85; ctx.fillRect(71 + k * cw, Y(l) - 10, Math.ceil(cw), 20);
        });
        ctx.globalAlpha = 1;
      }
      if (++frame % 15 === 0) {
        setLabels(em.current.map((e) => {
          const m = e.hist.reduce((a, b) => a + b, 0) / Math.max(1, e.hist.length);
          const sd = Math.sqrt(e.hist.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, e.hist.length));
          return { sd, stable: sd < 4 };
        }));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Frame
      title="Reading a kymograph"
      note="synthetic emitters · wavelength (nm) against time"
      controls={<>
        <Slider label="Spectral diffusion" value={diff} min={0} max={3} step={0.05} onChange={setDiff} fmt={(v) => v.toFixed(2)} />
        <Slider label="Blinking" value={blink} min={0} max={0.15} step={0.005} onChange={setBlink} fmt={(v) => v.toFixed(3)} />
        <Btn onClick={() => { em.current = newEmitters(); cols.current = [[], [], []]; }}>New emitters</Btn>
      </>}
      readout={<>{labels.map((l, i) => <Stat key={i} k={`E${i + 1}`} v={`σ ${l.sd.toFixed(1)} nm · ${l.stable ? "stable" : "drifting"}`} />)}</>}
    >
      <canvas ref={ref} className="block h-[320px] w-full" role="img" aria-label="Three synthetic spectral kymographs scrolling in time" />
    </Frame>
  );
}
