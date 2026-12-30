"use client";

import { useEffect, useRef, useState } from "react";
import { HeroButton, HeroEyebrow, HeroLede, HeroTitle } from "./HeroCopy";

/**
 * Concept 4, "Band structure": the dispersion of a dimerised chain (the Su–Schrieffer–Heeger model,
 * E±(k) = ±√(t₁² + t₂² + 2 t₁ t₂ cos ka)), drawn across the hero with its density of states at the edge.
 * Horizontal pointer position picks k; vertical position sets the Fermi level and fills the states below it.
 * A click swaps the hoppings (t₁ ↔ t₂). Illustrative, in units of the mean hopping t.
 */
export function HeroBands() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [read, setRead] = useState({ k: 0.5, ef: -0.4, fill: 0.3, gap: 0.8, t1: 0.6 });

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = { k: 0.55, ef: -0.35, tk: 0.55, tef: -0.35, t1: 0.6, tt1: 0.6, w: 0, h: 0 };
    let raf = 0, frame = 0;
    const css = () => getComputedStyle(document.documentElement);
    const EMAX = 2.4;

    const size = () => {
      st.w = box.clientWidth; st.h = box.clientHeight;
      canvas.width = st.w * devicePixelRatio; canvas.height = st.h * devicePixelRatio;
      canvas.style.width = `${st.w}px`; canvas.style.height = `${st.h}px`;
    };
    const band = (k: number, t1: number, sign: number) => {
      const t2 = 2 - t1; // mean hopping t = 1
      return sign * Math.sqrt(t1 * t1 + t2 * t2 + 2 * t1 * t2 * Math.cos(k * Math.PI));
    };

    const draw = (t: number) => {
      st.k += (st.tk - st.k) * 0.12; st.ef += (st.tef - st.ef) * 0.12; st.t1 += (st.tt1 - st.t1) * 0.06;
      const breathe = reduce ? 0 : 0.05 * Math.sin(t / 1400);
      const t1 = st.t1 + breathe;
      const c = css();
      const ink = c.getPropertyValue("--ink").trim(), muted = c.getPropertyValue("--muted").trim();
      const accent = c.getPropertyValue("--accent").trim(), sea = c.getPropertyValue("--sea").trim(), rule = c.getPropertyValue("--rule").trim();
      const { w, h } = st;
      const dpr = devicePixelRatio;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const left = w < 720 ? 16 : w * 0.56, right = w - (w < 720 ? 56 : 130), top = h * 0.16, bottom = h * 0.7;
      const X = (k: number) => left + ((k + 1) / 2) * (right - left);
      const Y = (e: number) => (top + bottom) / 2 - (e / EMAX) * ((bottom - top) / 2);

      // axes and grid
      ctx.strokeStyle = rule; ctx.lineWidth = 1;
      ctx.beginPath();
      for (const k of [-1, -0.5, 0, 0.5, 1]) { ctx.moveTo(X(k), top); ctx.lineTo(X(k), bottom); }
      ctx.moveTo(left, Y(0)); ctx.lineTo(right, Y(0));
      ctx.stroke();
      ctx.fillStyle = muted; ctx.font = `11px ${c.getPropertyValue("--font-plex-mono") || "monospace"}`;
      ctx.textAlign = "center";
      [["−π/a", -1], ["0", 0], ["π/a", 1]].forEach(([l, k]) => ctx.fillText(l as string, X(k as number), bottom + 18));

      // filled states below E_F
      const N = 240;
      ctx.fillStyle = accent; ctx.globalAlpha = 0.16;
      // occupied energies: a soft wash below E_F
      const grad = ctx.createLinearGradient(0, Y(st.ef), 0, bottom);
      grad.addColorStop(0, accent); grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad; ctx.globalAlpha = 0.12;
      ctx.fillRect(left, Y(st.ef), right - left, bottom - Y(st.ef));
      ctx.globalAlpha = 1;

      // bands
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const k = -1 + (2 * i) / N, x = X(k), y = Y(band(k, t1, sign));
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
        // filled states drawn over the band in the accent
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i <= N; i++) {
          const k = -1 + (2 * i) / N, e = band(k, t1, sign);
          if (e <= st.ef) { if (pen) ctx.lineTo(X(k), Y(e)); else { ctx.moveTo(X(k), Y(e)); pen = true; } } else pen = false;
        }
        ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.stroke();
      }

      // Fermi level
      ctx.setLineDash([5, 6]); ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(left, Y(st.ef)); ctx.lineTo(right, Y(st.ef)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = accent; ctx.textAlign = "left"; ctx.fillText("E_F", right + 8, Y(st.ef) + 4);

      // k marker
      ctx.strokeStyle = sea; ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.moveTo(X(st.k), top); ctx.lineTo(X(st.k), bottom); ctx.stroke(); ctx.globalAlpha = 1;
      for (const sign of [-1, 1]) {
        const e = band(st.k, t1, sign);
        ctx.fillStyle = e <= st.ef ? accent : sea;
        ctx.beginPath(); ctx.arc(X(st.k), Y(e), 5, 0, Math.PI * 2); ctx.fill();
      }

      // density of states: histogram of E(k) over the Brillouin zone, at the right edge
      const bins = 90, hist = new Float32Array(bins);
      const M = 2000;
      for (let i = 0; i < M; i++) {
        const k = -1 + (2 * (i + 0.5)) / M;
        for (const sign of [-1, 1]) { const b = Math.floor(((band(k, t1, sign) + EMAX) / (2 * EMAX)) * bins); if (b >= 0 && b < bins) hist[b]++; }
      }
      const hmax = Math.max(...hist), dosW = w < 720 ? 36 : 80, dosX = right + (w < 720 ? 4 : 24);
      for (let b = 0; b < bins; b++) {
        const e0 = -EMAX + (2 * EMAX * b) / bins, y0 = Y(e0), y1 = Y(e0 + (2 * EMAX) / bins);
        ctx.fillStyle = e0 < st.ef ? accent : muted; ctx.globalAlpha = e0 < st.ef ? 0.7 : 0.35;
        ctx.fillRect(dosX, y1, (Math.min(hist[b], hmax * 0.35) / (hmax * 0.35)) * dosW, Math.max(1, y0 - y1 - 1));
      }
      ctx.globalAlpha = 1;

      if (++frame % 5 === 0) {
        // filling fraction: share of the two bands' states below E_F
        let below = 0;
        for (let i = 0; i < M; i++) { const k = -1 + (2 * (i + 0.5)) / M; if (band(k, t1, -1) <= st.ef) below++; if (band(k, t1, 1) <= st.ef) below++; }
        setRead({ k: st.k, ef: st.ef, fill: below / (2 * M), gap: 2 * Math.abs(t1 - (2 - t1)), t1 });
      }
      raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const left = st.w < 720 ? 16 : st.w * 0.56, right = st.w - (st.w < 720 ? 56 : 130);
      st.tk = Math.max(-1, Math.min(1, ((e.clientX - r.left - left) / (right - left)) * 2 - 1));
      const top = st.h * 0.16, bottom = st.h * 0.7;
      st.tef = Math.max(-EMAX, Math.min(EMAX, (((top + bottom) / 2 - (e.clientY - r.top)) / ((bottom - top) / 2)) * EMAX));
    };
    const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("a,button")) return; st.tt1 = 2 - st.tt1; };
    size();
    raf = requestAnimationFrame(draw);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("click", onClick);
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); box.removeEventListener("pointermove", onMove); box.removeEventListener("click", onClick); window.removeEventListener("resize", size); };
  }, []);

  const phase = read.t1 < 1 ? "topological (t₁ < t₂)" : "trivial (t₁ > t₂)";
  return (
    <div ref={boxRef} className="relative h-[100svh] min-h-[620px] cursor-crosshair overflow-hidden">
      <canvas ref={canvasRef} className="hero-canvas opacity-70 md:opacity-100" aria-hidden />
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[84rem] flex-col justify-between px-5 pb-24 pt-28 md:px-10">
        <HeroEyebrow><span className="hidden sm:inline">· SSH chain, illustrative</span></HeroEyebrow>
        <HeroTitle />
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-6"><HeroLede /><HeroButton /></div>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:grid-cols-4 md:text-right" aria-label="Band-structure readout">
            <div><dt>k</dt><dd className="figure-mono mt-1 text-xl tabular-nums normal-case">{read.k.toFixed(2)}π/a</dd></div>
            <div><dt>E<sub>F</sub></dt><dd className="figure-mono mt-1 text-xl tabular-nums normal-case">{read.ef.toFixed(2)} t</dd></div>
            <div><dt>Filling</dt><dd className="figure-mono mt-1 text-xl tabular-nums">{Math.round(read.fill * 100)}%</dd></div>
            <div><dt>Gap</dt><dd className="figure-mono mt-1 text-xl tabular-nums normal-case">{read.gap.toFixed(2)} t</dd></div>
            <p className="col-span-2 normal-case tracking-normal sm:col-span-4">{phase}. Move to pick k and E<sub>F</sub>; click to swap hoppings.</p>
          </dl>
        </div>
      </div>
    </div>
  );
}
