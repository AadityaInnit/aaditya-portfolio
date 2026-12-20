"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  bandsAt, brillouinZone, densityOfStates, HIGH_SYMMETRY, insidePolygon, samplePath, sshD, sshEnergy, sshOpenChain, sshWinding,
  type Lattice, type ModelParams, type Vec2,
} from "@/lib/physics";
import { candlelight, drawAxes, niceTicks, prepare, sx, sy, useSize, usePalette, type Frame } from "./canvas";

const PI = Math.PI;

/* ------------------------------------------------------------------ shared pieces */

function Canvas({
  draw, label, className = "", tabIndex, onPointerDown, onPointerMove, onPointerUp, onKeyDown,
}: {
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  label: string;
  className?: string;
  tabIndex?: number;
  onPointerDown?: (e: PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove?: (e: PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp?: (e: PointerEvent<HTMLCanvasElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLCanvasElement>) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { w, h } = useSize(wrap);
  useEffect(() => {
    if (!canvas.current || w < 10 || h < 10) return;
    draw(prepare(canvas.current, w, h), w, h);
  }, [draw, w, h]);
  return (
    <div ref={wrap} className={`relative ${className}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        tabIndex={tabIndex}
        className="absolute inset-0 h-full w-full touch-none rounded-[2px] outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

function Slider({
  label, symbol, value, min, max, step, onChange, format = (v: number) => v.toFixed(2),
}: {
  label: string; symbol: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; format?: (v: number) => string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-sans text-[11px] uppercase tracking-[0.16em] text-muted">
          {label} <span className="font-display text-base normal-case italic tracking-normal text-ink">{symbol}</span>
        </label>
        <output htmlFor={id} className="font-mono text-xs tabular-nums text-ink">{format(value)}</output>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function PanelTitle({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="mb-2 flex items-baseline gap-2 font-sans text-[11px] uppercase tracking-[0.16em] text-muted">
      <span className="font-display text-sm normal-case italic tracking-normal text-gilt">fig. {n}</span>
      {children}
    </p>
  );
}

function Readout({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-rule pt-4 sm:grid-cols-4" aria-live="polite">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="font-sans text-[10px] uppercase tracking-[0.16em] text-muted">{k}</dt>
          <dd className="font-mono text-sm tabular-nums text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const fmt = (x: number, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d)).replace("-", "−");

function plotFrame(w: number, h: number, x0: number, x1: number, y0: number, y1: number, pad = { l: 46, r: 12, t: 10, b: 40 }): Frame {
  return { x: pad.l, y: pad.t, w: w - pad.l - pad.r, h: h - pad.t - pad.b, x0, x1, y0, y1 };
}

function line(ctx: CanvasRenderingContext2D, f: Frame, xs: number[], ys: number[], color: string, width = 1.6) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(f.x, f.y, f.w, f.h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.beginPath();
  xs.forEach((x, i) => (i ? ctx.lineTo(sx(f, x), sy(f, ys[i])) : ctx.moveTo(sx(f, x), sy(f, ys[i]))));
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ SSH chain */

const K_SAMPLES = Array.from({ length: 241 }, (_, i) => -PI + (2 * PI * i) / 240);

function SSHView() {
  const pal = usePalette();
  const [v, setV] = useState(0.5);
  const [w, setW] = useState(1.0);
  const [cells, setCells] = useState(20);
  const [picked, setPicked] = useState<number | null>(null);

  const chain = useMemo(() => sshOpenChain(v, w, cells), [v, w, cells]);
  const winding = useMemo(() => sshWinding(v, w), [v, w]);
  const gap = 2 * Math.abs(v - w);
  // in-gap states: well inside the bulk gap (finite-size splitting is exponentially small for w > v)
  const edge = useMemo(
    () => chain.values.map((e, i) => (gap > 0.05 && Math.abs(e) < 0.25 * gap ? i : -1)).filter((i) => i >= 0),
    [chain, gap],
  );
  const n = chain.values.length;
  const selected = picked !== null && picked < n ? picked : edge.length ? edge[edge.length - 1] : n / 2;
  const psi2 = chain.vectors[selected].map((c) => c * c);

  const drawBands = useCallback(
    (ctx: CanvasRenderingContext2D, W: number, H: number) => {
      const f = plotFrame(W, H, -PI, PI, -4.2, 4.2);
      drawAxes(ctx, f, pal, {
        xTicks: [{ v: -PI, label: "−π" }, { v: 0, label: "0" }, { v: PI, label: "π" }],
        yTicks: [-4, -2, 0, 2, 4], xLabel: "k", yLabel: "E / t", zeroLine: true,
      });
      const up = K_SAMPLES.map((k) => sshEnergy(v, w, k));
      line(ctx, f, K_SAMPLES, up, pal.accent);
      line(ctx, f, K_SAMPLES, up.map((e) => -e), pal.accent);
      // shade the gap
      ctx.fillStyle = pal.gilt;
      ctx.globalAlpha = 0.1;
      ctx.fillRect(f.x, sy(f, gap / 2), f.w, sy(f, -gap / 2) - sy(f, gap / 2));
      ctx.globalAlpha = 1;
    },
    [pal, v, w, gap],
  );

  const drawWinding = useCallback(
    (ctx: CanvasRenderingContext2D, W: number, H: number) => {
      const side = Math.min(W - 58, H - 50);
      const R = Math.max(1.2, (v + w) * 1.25);
      const f: Frame = { x: 46 + (W - 58 - side) / 2, y: 10, w: side, h: side, x0: -R, x1: R, y0: -R, y1: R };
      const ticks = niceTicks(-R, R, 4);
      drawAxes(ctx, f, pal, {
        xTicks: ticks.map((t) => ({ v: t, label: `${t}`.replace("-", "−") })),
        yTicks: ticks, xLabel: "d · x̂", yLabel: "d · ŷ",
      });
      const ds = K_SAMPLES.map((k) => sshD(v, w, k));
      line(ctx, f, ds.map((d) => d[0]), ds.map((d) => d[1]), pal.accent, 1.8);
      // arrow showing the sense of traversal (k increasing)
      const [ax, ay] = sshD(v, w, PI / 2);
      const [bx, by] = sshD(v, w, PI / 2 + 0.15);
      const ang = Math.atan2(sy(f, by) - sy(f, ay), sx(f, bx) - sx(f, ax));
      ctx.save();
      ctx.translate(sx(f, ax), sy(f, ay));
      ctx.rotate(ang);
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-5, -4.5);
      ctx.lineTo(-5, 4.5);
      ctx.fill();
      ctx.restore();
      // origin
      ctx.fillStyle = winding === 1 ? pal.gilt : pal.ink;
      ctx.beginPath();
      ctx.arc(sx(f, 0), sy(f, 0), 4, 0, 2 * PI);
      ctx.fill();
      ctx.font = pal.font;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("origin", sx(f, 0) + 6, sy(f, 0) + 6);
    },
    [pal, v, w, winding],
  );

  const specFrame = useCallback((W: number, H: number) => plotFrame(W, H, -0.5, n - 0.5, -4.2, 4.2), [n]);
  const drawSpectrum = useCallback(
    (ctx: CanvasRenderingContext2D, W: number, H: number) => {
      const f = specFrame(W, H);
      drawAxes(ctx, f, pal, {
        xTicks: [0, n / 2, n - 1].map((i) => ({ v: i, label: `${i + 1}` })),
        yTicks: [-4, -2, 0, 2, 4], xLabel: "eigenstate (ordered by energy)", yLabel: "E / t", zeroLine: true,
      });
      chain.values.forEach((e, i) => {
        const isEdge = edge.includes(i);
        ctx.fillStyle = isEdge ? pal.gilt : pal.accent;
        ctx.beginPath();
        ctx.arc(sx(f, i), sy(f, e), isEdge ? 3.6 : 2.4, 0, 2 * PI);
        ctx.fill();
      });
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx(f, selected), sy(f, chain.values[selected]), 7, 0, 2 * PI);
      ctx.stroke();
    },
    [pal, chain, edge, selected, n, specFrame],
  );

  const drawPsi = useCallback(
    (ctx: CanvasRenderingContext2D, W: number, H: number) => {
      const top = Math.max(0.05, ...psi2) * 1.1;
      const f = plotFrame(W, H, -0.5, n - 0.5, 0, top);
      drawAxes(ctx, f, pal, {
        xTicks: [0, n - 1].map((i) => ({ v: i, label: `${i + 1}` })),
        yTicks: niceTicks(0, top, 3), xLabel: "site (left end → right end)", yLabel: "|ψ|²",
      });
      const bw = Math.max(1, (f.w / n) * 0.7);
      psi2.forEach((p, i) => {
        ctx.fillStyle = i % 2 === 0 ? pal.accent : pal.gilt;
        const y = sy(f, p);
        ctx.fillRect(sx(f, i) - bw / 2, y, bw, sy(f, 0) - y);
      });
    },
    [pal, psi2, n],
  );

  const pick = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = specFrame(r.width, r.height);
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    let best = 0;
    let bd = Infinity;
    chain.values.forEach((en, i) => {
      const d = Math.hypot(sx(f, i) - px, sy(f, en) - py);
      if (d < bd) [bd, best] = [d, i];
    });
    setPicked(best);
  };
  const stepPick = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setPicked(Math.min(n - 1, Math.max(0, selected + d)));
  };

  const phase = winding === null ? "critical — gap closed" : winding === 1 ? "topological" : "trivial";

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      <div className="flex flex-col gap-6">
        <Slider label="intra-cell hopping" symbol="v" value={v} min={0} max={2} step={0.01} onChange={(x) => { setV(x); setPicked(null); }} />
        <Slider label="inter-cell hopping" symbol="w" value={w} min={0} max={2} step={0.01} onChange={(x) => { setW(x); setPicked(null); }} />
        <Slider label="unit cells" symbol="N" value={cells} min={10} max={40} step={1} format={(x) => `${x}`} onChange={(x) => { setCells(x); setPicked(null); }} />
        <div className="font-serif text-[15px] leading-relaxed text-muted">
          <p>
            Two sites per cell, alternating bonds <i>v</i> and <i>w</i>. The Bloch Hamiltonian is <i>d</i>(<i>k</i>)·σ with{" "}
            <i>d</i> = (<i>v</i> + <i>w</i> cos <i>k</i>, <i>w</i> sin <i>k</i>), so the bands are ±|<i>d</i>| and the bulk gap is 2|<i>v</i> − <i>w</i>|.
          </p>
          <p className="mt-3">
            When <i>w</i> &gt; <i>v</i> the loop traced by <i>d</i>(<i>k</i>) encircles the origin (winding number 1), and the open chain
            carries two states pinned near zero energy, one at each end. Click a state in fig. 3, or focus it and use the arrow keys.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 md:grid-cols-2">
          <figure>
            <PanelTitle n="1">bulk bands E(k)</PanelTitle>
            <Canvas className="h-56" draw={drawBands} label={`SSH bulk bands for v = ${v.toFixed(2)}, w = ${w.toFixed(2)}; gap ${gap.toFixed(2)}`} />
          </figure>
          <figure>
            <PanelTitle n="2">winding of d(k)</PanelTitle>
            <Canvas className="h-56" draw={drawWinding} label={`Loop of d(k) in the plane; winding number ${winding ?? "undefined"}`} />
          </figure>
          <figure>
            <PanelTitle n="3">open chain · {2 * cells} sites</PanelTitle>
            <Canvas
              className="h-56 cursor-crosshair"
              draw={drawSpectrum}
              tabIndex={0}
              onPointerDown={pick}
              onKeyDown={stepPick}
              label={`Open-chain spectrum, ${edge.length} in-gap edge states. Selected state ${selected + 1} of ${n}. Use arrow keys to change.`}
            />
          </figure>
          <figure>
            <PanelTitle n="4">|ψ|² of state {selected + 1}</PanelTitle>
            <Canvas className="h-56" draw={drawPsi} label={`Probability density of state ${selected + 1} along the chain`} />
          </figure>
        </div>
        <Readout
          items={[
            ["bulk gap", fmt(gap, 2)],
            ["winding W", winding === null ? "undefined" : `${winding}`],
            ["phase", phase],
            ["selected E", fmt(chain.values[selected])],
          ]}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2D lattices */

const LATTICE_COPY: Record<Lattice, { second: { label: string; symbol: string; min: number; max: number }; text: React.ReactNode }> = {
  square: {
    second: { label: "next-nearest hopping", symbol: "t′", min: -0.5, max: 0.5 },
    text: (
      <>
        <p>
          One orbital per site on a square lattice: <i>E</i> = −2<i>t</i>(cos <i>k</i>ₓ + cos <i>k</i><sub>y</sub>) − 4<i>t</i>′ cos <i>k</i>ₓ cos <i>k</i><sub>y</sub>.
        </p>
        <p className="mt-3">
          The saddle points at X give a logarithmic van Hove singularity in the density of states — at <i>E</i> = 0 when <i>t</i>′ = 0.
          A finite <i>t</i>′ moves it to <i>E</i> = 4<i>t</i>′ and breaks particle–hole symmetry.
        </p>
      </>
    ),
  },
  honeycomb: {
    second: { label: "sublattice mass", symbol: "Δ", min: 0, max: 1.5 },
    text: (
      <>
        <p>
          Graphene&apos;s two-site honeycomb: <i>E</i><sub>±</sub> = ±√(Δ² + <i>t</i>²|<i>f</i>(<i>k</i>)|²), with <i>f</i> the sum of
          phases over the three nearest neighbours.
        </p>
        <p className="mt-3">
          At Δ = 0 the bands touch in Dirac cones at the K corners and the density of states vanishes linearly at <i>E</i> = 0. A mass
          that distinguishes the two sublattices opens a gap of 2Δ.
        </p>
      </>
    ),
  },
};

const HEAT = 200;

function LatticeView({ lattice }: { lattice: Lattice }) {
  const pal = usePalette();
  const [second, setSecond] = useState(0);
  const [probe, setProbe] = useState<Vec2>(lattice === "square" ? [PI / 2, PI / 4] : [1.6, 0.6]);
  const dragging = useRef(false);
  const params: ModelParams = useMemo(() => ({ lattice, t: 1, second }), [lattice, second]);
  const bz = useMemo(() => brillouinZone(lattice), [lattice]);
  const L = (lattice === "square" ? PI : (4 * PI) / (3 * Math.sqrt(3))) * 1.12;
  const path = useMemo(() => samplePath(lattice), [lattice]);
  const pathBands = useMemo(() => path.ks.map(([kx, ky]) => bandsAt(params, kx, ky)), [path, params]);
  const dos = useMemo(() => densityOfStates(params, 120, 220, 0.05), [params]);
  const eLo = dos.E[0] - 0.1;
  const eHi = dos.E[dos.E.length - 1] + 0.1;
  const probeE = bandsAt(params, probe[0], probe[1]);
  const gapValue = lattice === "honeycomb" ? 2 * second : null;

  // energy map of the top band, rendered once per parameter change into an offscreen canvas
  const heat = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = HEAT;
    c.height = HEAT;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(HEAT, HEAT);
    const vals = new Float32Array(HEAT * HEAT);
    let lo = Infinity;
    let hi = -Infinity;
    for (let j = 0; j < HEAT; j++)
      for (let i = 0; i < HEAT; i++) {
        const kx = -L + ((i + 0.5) / HEAT) * 2 * L;
        const ky = L - ((j + 0.5) / HEAT) * 2 * L;
        const b = bandsAt(params, kx, ky);
        const e = b[b.length - 1];
        vals[j * HEAT + i] = e;
        if (e < lo) lo = e;
        if (e > hi) hi = e;
      }
    for (let j = 0; j < HEAT; j++)
      for (let i = 0; i < HEAT; i++) {
        const kx = -L + ((i + 0.5) / HEAT) * 2 * L;
        const ky = L - ((j + 0.5) / HEAT) * 2 * L;
        const [r, g, b] = candlelight((vals[j * HEAT + i] - lo) / (hi - lo || 1));
        const o = 4 * (j * HEAT + i);
        img.data[o] = r;
        img.data[o + 1] = g;
        img.data[o + 2] = b;
        img.data[o + 3] = insidePolygon(bz, kx, ky) ? 255 : 70;
      }
    ctx.putImageData(img, 0, 0);
    return { canvas: c, lo, hi };
  }, [params, bz, L]);

  const bzFrame = useCallback(
    (W: number, H: number): Frame => {
      const side = Math.min(W - 16, H - 16);
      return { x: (W - side) / 2, y: (H - side) / 2, w: side, h: side, x0: -L, x1: L, y0: -L, y1: L };
    },
    [L],
  );

  const drawBZ = useCallback(
    (ctx: CanvasRenderingContext2D, W: number, H: number) => {
      const f = bzFrame(W, H);
      if (heat) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(heat.canvas, f.x, f.y, f.w, f.h);
      }
      const poly = (pts: readonly Vec2[], close: boolean) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(sx(f, x), sy(f, y)) : ctx.moveTo(sx(f, x), sy(f, y))));
        if (close) ctx.closePath();
        ctx.stroke();
      };
      ctx.strokeStyle = "rgba(248,238,214,0.85)";
      ctx.lineWidth = 1.2;
      poly(bz, true);
      // high-symmetry path
      const hs = HIGH_SYMMETRY[lattice];
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(248,238,214,0.9)";
      poly(hs.map((p) => p.k), false);
      ctx.setLineDash([]);
      ctx.font = `italic 15px ${getComputedStyle(document.documentElement).getPropertyValue("--font-cormorant") || "serif"}, serif`;
      ctx.textBaseline = "middle";
      hs.slice(0, -1).forEach(({ label, k }) => {
        const X = sx(f, k[0]);
        const Y = sy(f, k[1]);
        ctx.fillStyle = "#f8eed6";
        ctx.beginPath();
        ctx.arc(X, Y, 2.6, 0, 2 * PI);
        ctx.fill();
        ctx.textAlign = "left";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(18,13,9,0.75)";
        ctx.strokeText(label, X + 6, Y - 9);
        ctx.fillText(label, X + 6, Y - 9);
      });
      // probe
      const PX = sx(f, probe[0]);
      const PY = sy(f, probe[1]);
      ctx.strokeStyle = "#f8eed6";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(PX, PY, 8, 0, 2 * PI);
      ctx.moveTo(PX - 13, PY);
      ctx.lineTo(PX - 4, PY);
      ctx.moveTo(PX + 4, PY);
      ctx.lineTo(PX + 13, PY);
      ctx.moveTo(PX, PY - 13);
      ctx.lineTo(PX, PY - 4);
      ctx.moveTo(PX, PY + 4);
      ctx.lineTo(PX, PY + 13);
      ctx.stroke();
      ctx.font = pal.font;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
    },
    [bzFrame, heat, bz, lattice, probe, pal],
  );

  const drawPathBands = useCallback(
    (ctx: CanvasRenderingContext2D, W: number, H: number) => {
      const f = plotFrame(W, H, 0, path.length, eLo, eHi);
      drawAxes(ctx, f, pal, {
        xTicks: path.ticks.map((t) => ({ v: t.s, label: t.label })),
        yTicks: niceTicks(eLo, eHi, 5), yLabel: "E / t", zeroLine: true,
      });
      const nb = pathBands[0].length;
      for (let b = 0; b < nb; b++) line(ctx, f, path.s, pathBands.map((e) => e[b]), pal.accent, 1.8);
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = pal.gilt;
      ctx.lineWidth = 1;
      for (const e of probeE) {
        ctx.beginPath();
        ctx.moveTo(f.x, sy(f, e));
        ctx.lineTo(f.x + f.w, sy(f, e));
        ctx.stroke();
      }
      ctx.setLineDash([]);
    },
    [pal, path, pathBands, eLo, eHi, probeE],
  );

  const drawDOS = useCallback(
    (ctx: CanvasRenderingContext2D, W: number, H: number) => {
      const gmax = Math.max(...dos.g) * 1.08;
      const f = plotFrame(W, H, 0, gmax, eLo, eHi, { l: 14, r: 12, t: 10, b: 40 });
      drawAxes(ctx, f, pal, { xLabel: "g(E)", zeroLine: true });
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sx(f, 0), sy(f, dos.E[0]));
      dos.E.forEach((e, i) => ctx.lineTo(sx(f, dos.g[i]), sy(f, e)));
      ctx.lineTo(sx(f, 0), sy(f, dos.E[dos.E.length - 1]));
      ctx.closePath();
      ctx.fillStyle = pal.accent;
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      line(ctx, f, dos.g, dos.E, pal.accent, 1.5);
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = pal.gilt;
      for (const e of probeE) {
        ctx.beginPath();
        ctx.moveTo(f.x, sy(f, e));
        ctx.lineTo(f.x + f.w, sy(f, e));
        ctx.stroke();
      }
      ctx.setLineDash([]);
    },
    [pal, dos, eLo, eHi, probeE],
  );

  const moveTo = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = bzFrame(r.width, r.height);
    const kx = f.x0 + ((e.clientX - r.left - f.x) / f.w) * (f.x1 - f.x0);
    const ky = f.y1 - ((e.clientY - r.top - f.y) / f.h) * (f.y1 - f.y0);
    setProbe([Math.max(-L, Math.min(L, kx)), Math.max(-L, Math.min(L, ky))]);
  };
  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const s = 0.04 * PI;
    const d: Record<string, Vec2> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] };
    const m = d[e.key];
    if (!m) return;
    e.preventDefault();
    setProbe(([x, y]) => [Math.max(-L, Math.min(L, x + m[0])), Math.max(-L, Math.min(L, y + m[1]))]);
  };

  const copy = LATTICE_COPY[lattice];
  const kStr = `(${fmt(probe[0] / PI, 2)}, ${fmt(probe[1] / PI, 2)}) π`;

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      <div className="flex flex-col gap-6">
        <Slider
          label={copy.second.label}
          symbol={copy.second.symbol}
          value={second}
          min={copy.second.min}
          max={copy.second.max}
          step={0.01}
          onChange={setSecond}
        />
        <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-muted">
          nearest-neighbour hopping <span className="font-display text-base normal-case italic tracking-normal text-ink">t</span> = 1
        </p>
        <div className="font-serif text-[15px] leading-relaxed text-muted">
          {copy.text}
          <p className="mt-3">Drag the probe across the zone, or focus the map and use the arrow keys; its energies are marked in figs. 6 and 7.</p>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <figure>
            <PanelTitle n="5">first Brillouin zone · colour = {lattice === "square" ? "E(k)" : "upper band"}</PanelTitle>
            <Canvas
              className="aspect-square w-full cursor-grab active:cursor-grabbing"
              draw={drawBZ}
              tabIndex={0}
              onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                moveTo(e);
              }}
              onPointerMove={(e) => dragging.current && moveTo(e)}
              onPointerUp={() => (dragging.current = false)}
              onKeyDown={onKey}
              label={`Energy map over the Brillouin zone with a probe at k = ${kStr}. Use arrow keys to move the probe.`}
            />
            {heat && (
              <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-muted">
                <span>{fmt(heat.lo, 2)}</span>
                <span
                  aria-hidden
                  className="h-1.5 flex-1 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${[0, 0.2, 0.4, 0.6, 0.8, 1]
                      .map((t) => `rgb(${candlelight(t).map(Math.round).join(",")})`)
                      .join(",")})`,
                  }}
                />
                <span>{fmt(heat.hi, 2)}</span>
              </div>
            )}
          </figure>
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-2">
            <figure className="flex flex-col">
              <PanelTitle n="6">bands along {HIGH_SYMMETRY[lattice].map((p) => p.label).join("–")}</PanelTitle>
              <Canvas className="min-h-72 flex-1" draw={drawPathBands} label={`Band structure along the high-symmetry path for ${lattice} lattice`} />
            </figure>
            <figure className="flex flex-col">
              <PanelTitle n="7">DOS</PanelTitle>
              <Canvas className="min-h-72 flex-1" draw={drawDOS} label={`Density of states for ${lattice} lattice`} />
            </figure>
          </div>
        </div>
        <Readout
          items={[
            ["probe k", kStr],
            ["E(k)", probeE.map((e) => fmt(e)).join(" / ")],
            [lattice === "square" ? "van Hove at" : "gap", lattice === "square" ? `E = ${fmt(4 * second, 2)}` : fmt(gapValue ?? 0, 2)],
            ["bandwidth", fmt(dos.E[dos.E.length - 1] - dos.E[0] - 0.4, 2)],
          ]}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

const TABS = [
  { id: "ssh", label: "SSH chain", sub: "1D · topology" },
  { id: "square", label: "Square lattice", sub: "2D · van Hove" },
  { id: "honeycomb", label: "Honeycomb", sub: "2D · Dirac cones" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function BandExplorer() {
  const [tab, setTab] = useState<Tab>("ssh");
  const base = useId();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = TABS[(i + d + TABS.length) % TABS.length].id;
    setTab(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  };
  return (
    <div className="mat">
      <div role="tablist" aria-label="Model" className="mb-8 flex flex-wrap gap-x-8 gap-y-3 border-b border-rule" onKeyDown={onKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`${base}-tab-${t.id}`}
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`${base}-panel`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b pb-3 text-left transition-colors ${
              tab === t.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            <span className="block font-display text-xl italic">{t.label}</span>
            <span className="block font-sans text-[10px] uppercase tracking-[0.18em]">{t.sub}</span>
          </button>
        ))}
      </div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${tab}`}>
        {tab === "ssh" ? <SSHView /> : <LatticeView key={tab} lattice={tab} />}
      </div>
    </div>
  );
}

