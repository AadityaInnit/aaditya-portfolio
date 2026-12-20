"use client";

import { useEffect, useRef } from "react";
import { person } from "@/content/profile";

const PHI = (1 + Math.sqrt(5)) / 2;

/** Golden-section subdivision of a rectangle with the quarter arcs of the spiral (SVG path data). */
function goldenSpiral(x: number, y: number, w: number, depth: number) {
  const squares: string[] = [];
  let arcs = "";
  let h = w / PHI;
  let cx = x, cy = y, cw = w, ch = h;
  for (let i = 0; i < depth; i++) {
    const s = Math.min(cw, ch);
    let sx = cx, sy = cy;
    // squares are cut off left, top, right, bottom in turn; the spiral arc sweeps inside each
    const dir = i % 4;
    let start: [number, number], end: [number, number];
    if (dir === 0) { sx = cx; sy = cy; start = [sx, sy + s]; end = [sx + s, sy]; cx += s; cw -= s; }
    else if (dir === 1) { sx = cx; sy = cy; start = [sx, sy]; end = [sx + s, sy + s]; cy += s; ch -= s; }
    else if (dir === 2) { sx = cx + cw - s; sy = cy; start = [sx + s, sy]; end = [sx, sy + s]; cw -= s; }
    else { sx = cx; sy = cy + ch - s; start = [sx + s, sy + s]; end = [sx, sy]; ch -= s; }
    squares.push(`M${sx} ${sy}h${s}v${s}h${-s}Z`);
    arcs += `${i === 0 ? `M${start[0]} ${start[1]}` : ""}A${s} ${s} 0 0 1 ${end[0]} ${end[1]}`;
    h = ch;
  }
  return { squares: squares.join(""), arcs, frame: `M${x} ${y}h${w}v${w / PHI}h${-w}Z` };
}

function Construction() {
  const g = goldenSpiral(760, 150, 720, 9);
  const vp = { x: 1120, y: 520 };
  const rays = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return t < 0.5 ? { x: 0, y: 1000 * t * 2 } : { x: 1600, y: 1000 * (t - 0.5) * 2 };
  });
  return (
    <g fill="none" strokeLinecap="round">
      {/* perspective: rays to a single vanishing point, Brunelleschi-style */}
      <g strokeWidth="0.6" opacity="0.7">
        {rays.map((r, i) => <line key={i} x1={vp.x} y1={vp.y} x2={r.x} y2={r.y} />)}
        <line x1="0" y1={vp.y} x2="1600" y2={vp.y} strokeDasharray="2 6" />
      </g>
      {/* Vitruvian square and circle */}
      <g strokeWidth="0.9">
        <rect x="900" y="160" width="440" height="440" />
        <circle cx="1120" cy="380" r="220" />
        <circle cx="1120" cy="420" r="262" strokeDasharray="1 5" />
        <line x1="900" y1="160" x2="1340" y2="600" />
        <line x1="1340" y1="160" x2="900" y2="600" />
        <line x1="1120" y1="130" x2="1120" y2="700" strokeDasharray="1 4" />
      </g>
      {/* golden section */}
      <g strokeWidth="0.8">
        <path d={g.frame} />
        <path d={g.squares} opacity="0.75" />
        <path d={g.arcs} strokeWidth="1.3" />
      </g>
      <g className="font-mono" fontSize="11" fill="currentColor" stroke="none" opacity="0.9">
        <text x="770" y="140">φ = (1 + √5) / 2</text>
        <text x="1352" y="390">r</text>
        <text x={vp.x + 8} y={vp.y - 8}>v.p.</text>
      </g>
    </g>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const set = (x: number, y: number) => {
      el.style.setProperty("--lx", `${x}px`);
      el.style.setProperty("--ly", `${y}px`);
    };
    // Default: light from the upper right, as through a high window
    const rest = () => { const r = el.getBoundingClientRect(); set(r.width * 0.72, r.height * 0.32); };
    rest();
    if (reduce || !finePointer) {
      window.addEventListener("resize", rest);
      return () => window.removeEventListener("resize", rest);
    }
    let raf = 0;
    let last = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    { const r = el.getBoundingClientRect(); cx = tx = r.width * 0.72; cy = ty = r.height * 0.32; }
    // frame-rate independent exponential smoothing: the light lags the cursor like a hand-held candle
    const tick = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      const k = 1 - Math.exp(-dt / 110);
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      set(cx, cy);
      const r = el.getBoundingClientRect();
      el.style.setProperty("--px", ((cx / r.width) - 0.5).toFixed(4));
      el.style.setProperty("--py", ((cy / r.height) - 0.5).toFixed(4));
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) raf = requestAnimationFrame(tick);
      else { raf = 0; last = 0; }
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    el.addEventListener("pointermove", onMove);
    return () => { el.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  const light = "radial-gradient(circle 340px at var(--lx, 70%) var(--ly, 30%), #000 0%, rgb(0 0 0 / 0.55) 40%, transparent 100%)";

  return (
    <section
      id="top"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden border-b border-rule"
    >
      {/* ambient candle glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(circle 560px at var(--lx, 70%) var(--ly, 30%), rgb(var(--glow) / 0.16), transparent 70%)" }}
      />
      {/* the drawing: faint everywhere, revealed where the light falls */}
      <svg aria-hidden viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="hero-drawing pointer-events-none absolute inset-[-2%] -z-10 h-[104%] w-[104%] text-gilt opacity-[0.09]" stroke="currentColor">
        <Construction />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        className="hero-drawing pointer-events-none absolute inset-[-2%] -z-10 h-[104%] w-[104%] text-gilt opacity-80"
        stroke="currentColor"
        style={{ maskImage: light, WebkitMaskImage: light }}
      >
        <Construction />
      </svg>

      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-32 md:px-10 md:pb-24">
        <p className="eyebrow rise" style={{ "--delay": "100ms" } as React.CSSProperties}>Portfolio · 2026</p>
        <h1 id="hero-title" className="mt-5 max-w-[14ch] text-[clamp(3.2rem,9vw,8.5rem)] leading-[0.92]">
          {["Aaditya", "Sameer"].map((w, i) => (
            <span key={w} className="rise inline-block" style={{ "--delay": `${220 + i * 140}ms` } as React.CSSProperties}>{w}&nbsp;</span>
          ))}
          <em className="rise inline-block text-accent" style={{ "--delay": "520ms" } as React.CSSProperties}>Vichare</em>
        </h1>
        <div className="rise mt-10 grid gap-8 md:grid-cols-[1fr_1fr] md:items-end" style={{ "--delay": "820ms" } as React.CSSProperties}>
          <div>
            <p className="font-sans text-sm uppercase tracking-[0.16em] text-muted">Materials science · Physics · Computation</p>
            <p className="mt-4 max-w-[34rem] text-xl leading-relaxed md:text-[1.35rem]">{person.statement}</p>
            <p className="mt-3 max-w-[34rem] font-sans text-sm text-muted">
              {person.role}<br />{person.minor}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 font-sans text-sm md:justify-end">
            <a href="#work" className="link-quiet">Selected work ↓</a>
            <a href="#writing" className="link-quiet">Writing ↓</a>
          </div>
        </div>
        <p className="eyebrow rise mt-14 hidden [@media(hover:hover)]:block" style={{ "--delay": "1200ms" } as React.CSSProperties} aria-hidden>Move the cursor: the light follows</p>
      </div>
    </section>
  );
}
