"use client";

import { useEffect, useRef, useState } from "react";
import { HeroButton, HeroEyebrow, HeroLede, HeroTitle } from "./HeroCopy";

const TC = 2 / Math.log(1 + Math.SQRT2); // 2.269 J/k_B, exact critical temperature of the square-lattice Ising model

/**
 * Concept 2, "Anneal": a square-lattice Ising model (Metropolis dynamics, J = 1) cools from a hot, disordered
 * state. A small external field is positive inside the letters of the name and negative outside, so the
 * name condenses out of the noise as domains form. The cursor is a heat source that melts the order locally;
 * a click quenches the whole lattice back to high temperature.
 */
export function HeroIsing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState({ t: 0, m: 0, sweeps: 0 });

  useEffect(() => {
    const canvas = canvasRef.current, box = boxRef.current;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, alive = true;
    let gw = 0, gh = 0, cell = 5;
    let spin = new Int8Array(0), field = new Float32Array(0);
    let img: ImageData, small: HTMLCanvasElement, sctx: CanvasRenderingContext2D;
    let T = 4.2, sweeps = 0, frame = 0;
    const mouse = { x: -1, y: -1, on: false };

    const css = getComputedStyle(document.documentElement);
    const rgb = (v: string) => {
      const h = css.getPropertyValue(v).trim().replace("#", "");
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    };

    const build = async () => {
      await document.fonts.ready;
      if (!alive) return;
      const w = box.clientWidth, h = box.clientHeight;
      cell = w < 640 ? 4 : 5;
      gw = Math.ceil(w / cell); gh = Math.ceil(h / cell);
      canvas.width = w * devicePixelRatio; canvas.height = h * devicePixelRatio;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      small = document.createElement("canvas"); small.width = gw; small.height = gh;
      sctx = small.getContext("2d")!;
      img = sctx.createImageData(gw, gh);

      // the target: the name rasterised onto the lattice
      const m = document.createElement("canvas"); m.width = gw; m.height = gh;
      const mc = m.getContext("2d")!;
      const family = getComputedStyle(document.body).fontFamily;
      const lines = ["AADITYA", "VICHARE"];
      let fs = Math.floor(gh * (w < 720 ? 0.17 : 0.25));
      mc.font = `800 ${fs}px ${family}`;
      const widest = Math.max(...lines.map((l) => mc.measureText(l).width));
      const maxW = gw * (w < 720 ? 0.9 : 0.6);
      if (widest > maxW) fs = Math.floor((fs * maxW) / widest);
      mc.font = `800 ${fs}px ${family}`;
      mc.fillStyle = "#fff"; mc.textBaseline = "alphabetic";
      const x0 = gw * 0.05;
      const y0 = gh * (w < 720 ? 0.36 : 0.42);
      lines.forEach((l, i) => mc.fillText(l, x0, y0 + i * fs * 0.88));
      const md = mc.getImageData(0, 0, gw, gh).data;
      field = new Float32Array(gw * gh);
      spin = new Int8Array(gw * gh);
      for (let i = 0; i < gw * gh; i++) {
        field[i] = md[i * 4 + 3] > 100 ? 0.9 : -0.3;
        spin[i] = Math.random() < 0.5 ? 1 : -1;
      }
      T = reduce ? 0.9 : 4.2; sweeps = 0;
      if (reduce) for (let k = 0; k < 60; k++) sweep(1);
    };

    const sweep = (fraction: number) => {
      const n = gw * gh, count = Math.floor(n * fraction);
      const mx = mouse.on ? mouse.x / cell : -1e9, my = mouse.on ? mouse.y / cell : -1e9;
      const R2 = (110 / cell) ** 2;
      for (let s = 0; s < count; s++) {
        const i = (Math.random() * n) | 0;
        const x = i % gw, y = (i / gw) | 0;
        const nb = spin[y * gw + ((x + 1) % gw)] + spin[y * gw + ((x - 1 + gw) % gw)] + spin[((y + 1) % gh) * gw + x] + spin[((y - 1 + gh) % gh) * gw + x];
        const dE = 2 * spin[i] * (nb + field[i]);
        const dx = x - mx, dy = y - my;
        const local = T + 6 * Math.exp(-(dx * dx + dy * dy) / R2);
        if (dE <= 0 || Math.random() < Math.exp(-dE / local)) spin[i] = -spin[i] as 1 | -1;
      }
      sweeps += fraction;
    };

    const draw = () => {
      const ink = rgb("--ink"), sea = rgb("--sea"), accent = rgb("--accent");
      const d = img.data;
      let m = 0;
      for (let i = 0; i < gw * gh; i++) {
        const up = spin[i] > 0, inside = field[i] > 0;
        m += spin[i];
        const o = i * 4;
        if (up && inside) { d[o] = ink[0]; d[o + 1] = ink[1]; d[o + 2] = ink[2]; d[o + 3] = 235; }
        else if (up) { d[o] = sea[0]; d[o + 1] = sea[1]; d[o + 2] = sea[2]; d[o + 3] = 70; }
        else if (inside) { d[o] = accent[0]; d[o + 1] = accent[1]; d[o + 2] = accent[2]; d[o + 3] = 150; }
        else d[o + 3] = 0;
      }
      sctx.putImageData(img, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, gw * cell * devicePixelRatio, gh * cell * devicePixelRatio);
      return m / (gw * gh);
    };

    const loop = () => {
      if (!alive) return;
      if (gw) {
        // annealing schedule: exponential cooling towards 0.45 Tc
        T = Math.max(0.45 * TC, T * 0.993);
        sweep(reduce ? 0 : 0.9);
        const m = draw();
        if (++frame % 6 === 0) setRead({ t: T / TC, m, sweeps: Math.round(sweeps) });
      }
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = e.pointerType === "mouse" || e.buttons > 0;
    };
    const onLeave = () => { mouse.on = false; };
    const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("a,button")) return; T = 4.2; };
    let resizeT = 0;
    const onResize = () => { clearTimeout(resizeT); resizeT = window.setTimeout(build, 200); };

    build();
    raf = requestAnimationFrame(loop);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerleave", onLeave);
    box.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);
    return () => {
      alive = false; cancelAnimationFrame(raf);
      box.removeEventListener("pointermove", onMove); box.removeEventListener("pointerleave", onLeave);
      box.removeEventListener("click", onClick); window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={boxRef} className="relative h-[100svh] min-h-[620px] cursor-crosshair overflow-hidden">
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden />
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[84rem] flex-col justify-between px-5 pb-24 pt-28 md:px-10">
        <HeroEyebrow><span className="hidden sm:inline">· Ising model, Metropolis dynamics</span></HeroEyebrow>
        <HeroTitle hidden />
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-6">
            <HeroLede />
            <HeroButton />
          </div>
          <dl className="grid grid-cols-3 gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted md:text-right" aria-label="Simulation readout">
            <div><dt>T / T<sub>c</sub></dt><dd className="figure-mono mt-1 text-2xl tabular-nums">{read.t.toFixed(2)}</dd></div>
            <div><dt className="normal-case">⟨m⟩</dt><dd className="figure-mono mt-1 text-2xl tabular-nums">{read.m.toFixed(2)}</dd></div>
            <div><dt>Sweeps</dt><dd className="figure-mono mt-1 text-2xl tabular-nums">{read.sweeps}</dd></div>
            <p className="col-span-3 normal-case tracking-normal md:text-right">Your cursor is a heat source. Click to quench.</p>
          </dl>
        </div>
      </div>
    </div>
  );
}
