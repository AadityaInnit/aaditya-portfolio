"use client";

import { useEffect, useRef, useState } from "react";
import { HeroButton, HeroEyebrow, HeroLede, HeroTitle } from "./HeroCopy";

const N = 32; // database size; optimal number of Grover iterations is ⌊π/4 · √N⌋ = 4
const OPT = Math.floor((Math.PI / 4) * Math.sqrt(N));

type Phase = "uniform" | "oracle" | "diffusion";

/**
 * Concept 5, "Search": Grover's algorithm on 32 basis states, with exact amplitudes. The oracle flips the
 * sign of the marked state; the diffusion operator reflects every amplitude about the mean (drawn as a
 * line). After ⌊π/4·√N⌋ rounds the marked state holds almost all the probability, then the search starts
 * over. Click any bar to mark it.
 */
export function HeroGrover() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [read, setRead] = useState({ iter: 0, p: 1 / N, phase: "uniform" as Phase, marked: 19 });

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const amp0 = 1 / Math.sqrt(N);
    const s = {
      marked: 19, target: new Float64Array(N).fill(amp0), shown: new Float64Array(N).fill(amp0),
      iter: 0, phase: "uniform" as Phase, next: 0, hover: -1, w: 0, h: 0, mean: amp0,
    };
    let raf = 0;
    const STEP_MS = reduce ? 2600 : 1100;

    const size = () => {
      s.w = box.clientWidth; s.h = box.clientHeight;
      canvas.width = s.w * devicePixelRatio; canvas.height = s.h * devicePixelRatio;
      canvas.style.width = `${s.w}px`; canvas.style.height = `${s.h}px`;
    };
    const reset = (marked = s.marked) => {
      s.marked = marked; s.target.fill(amp0); s.iter = 0; s.phase = "uniform"; s.mean = amp0;
      setRead({ iter: 0, p: 1 / N, phase: "uniform", marked });
    };
    const advance = () => {
      const a = s.target;
      if (s.phase === "diffusion" && s.iter >= OPT) { reset(); return; }
      if (s.phase !== "oracle") {
        a[s.marked] = -a[s.marked]; // oracle: phase flip of |w⟩
        s.phase = "oracle";
        s.mean = a.reduce((x, y) => x + y, 0) / N;
      } else {
        const mean = a.reduce((x, y) => x + y, 0) / N;
        for (let i = 0; i < N; i++) a[i] = 2 * mean - a[i]; // diffusion: 2|s⟩⟨s| − I
        s.phase = "diffusion"; s.iter++;
        s.mean = a.reduce((x, y) => x + y, 0) / N;
      }
      setRead({ iter: s.iter, p: a[s.marked] ** 2, phase: s.phase, marked: s.marked });
    };

    const geom = () => {
      const left = s.w < 720 ? 16 : s.w * 0.58, right = s.w - (s.w < 720 ? 16 : 56);
      const mid = s.h * 0.42, scale = s.h * 0.3;
      return { left, right, mid, scale, bw: (right - left) / N };
    };

    const draw = (t: number) => {
      if (!s.next) s.next = t + STEP_MS;
      if (t >= s.next) { advance(); s.next = t + (s.phase === "diffusion" && s.iter >= OPT ? STEP_MS * 2.2 : STEP_MS); }
      for (let i = 0; i < N; i++) s.shown[i] += (s.target[i] - s.shown[i]) * (reduce ? 1 : 0.14);
      const c = getComputedStyle(document.documentElement);
      const ink = c.getPropertyValue("--ink").trim(), muted = c.getPropertyValue("--muted").trim();
      const accent = c.getPropertyValue("--accent").trim(), sea = c.getPropertyValue("--sea").trim(), rule = c.getPropertyValue("--rule").trim();
      const { left, right, mid, scale, bw } = geom();
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.strokeStyle = rule; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left, mid); ctx.lineTo(right, mid); ctx.stroke();
      for (let i = 0; i < N; i++) {
        const a = s.shown[i], x = left + i * bw + bw * 0.18, wdt = bw * 0.64;
        const hgt = a * scale;
        ctx.fillStyle = i === s.marked ? accent : i === s.hover ? ink : muted;
        ctx.globalAlpha = i === s.marked ? 1 : i === s.hover ? 0.8 : 0.45;
        ctx.fillRect(x, hgt >= 0 ? mid - hgt : mid, wdt, Math.max(1, Math.abs(hgt)));
      }
      ctx.globalAlpha = 1;
      // mean amplitude: the axis of the reflection
      const my = mid - s.mean * scale;
      ctx.setLineDash([4, 6]); ctx.strokeStyle = sea; ctx.beginPath(); ctx.moveTo(left, my); ctx.lineTo(right, my); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = sea; ctx.font = "11px ui-monospace, monospace"; ctx.textAlign = "right";
      ctx.fillText("mean ⟨a⟩", right, my - 6);
      ctx.fillStyle = muted; ctx.textAlign = "left";
      ctx.fillText(`|${s.marked.toString(2).padStart(5, "0")}⟩`, left + s.marked * bw - 6, mid + Math.max(0, -s.shown[s.marked] * scale) + 18);
      raf = requestAnimationFrame(draw);
    };

    const indexAt = (e: MouseEvent) => {
      const r = box.getBoundingClientRect();
      const { left, right, bw } = geom();
      const x = e.clientX - r.left;
      return x < left || x > right ? -1 : Math.min(N - 1, Math.floor((x - left) / bw));
    };
    const onMove = (e: PointerEvent) => { s.hover = indexAt(e); };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a,button")) return;
      const i = indexAt(e);
      if (i >= 0) { reset(i); s.next = performance.now() + 700; }
    };
    size();
    raf = requestAnimationFrame(draw);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("click", onClick);
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); box.removeEventListener("pointermove", onMove); box.removeEventListener("click", onClick); window.removeEventListener("resize", size); };
  }, []);

  const label = read.phase === "uniform" ? "H⊗n · uniform superposition" : read.phase === "oracle" ? "oracle · phase flip" : "diffusion · reflect about mean";
  return (
    <div ref={boxRef} className="relative h-[100svh] min-h-[620px] cursor-pointer overflow-hidden">
      <canvas ref={canvasRef} className="hero-canvas opacity-60 md:opacity-100" aria-hidden />
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[84rem] flex-col justify-between px-5 pb-24 pt-28 md:px-10">
        <HeroEyebrow><span className="hidden sm:inline">· Grover search, N = {N}</span></HeroEyebrow>
        <HeroTitle />
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-6"><HeroLede /><HeroButton /></div>
          <dl className="grid grid-cols-3 gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted md:text-right" aria-label="Grover readout">
            <div><dt>Iteration</dt><dd className="figure-mono mt-1 text-xl tabular-nums">{read.iter} / {OPT}</dd></div>
            <div><dt>P(marked)</dt><dd className="figure-mono mt-1 text-xl tabular-nums">{read.p.toFixed(3)}</dd></div>
            <div><dt>Classical</dt><dd className="figure-mono mt-1 text-xl tabular-nums">{((read.iter * 1) / N).toFixed(3)}</dd></div>
            <p className="col-span-3 normal-case tracking-normal">{label}. “Classical” is the chance of a blind search after the same number of queries. Click a bar to mark it.</p>
          </dl>
        </div>
      </div>
    </div>
  );
}
